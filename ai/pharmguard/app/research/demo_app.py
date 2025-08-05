# fastapi_app.py
from fastapi import FastAPI, HTTPException, UploadFile, File, Request, Depends, status
from fastapi.responses import HTMLResponse, StreamingResponse
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Generator
from contextlib import asynccontextmanager
from starlette.middleware.base import BaseHTTPMiddleware
import chromadb
from chromadb.utils import embedding_functions
import uvicorn
import os
import json
import time
import logging
from dotenv import load_dotenv
# from google.cloud import vision  # 필요시에만 동적으로 import
import io
from PIL import Image
import base64
from llama_cpp import Llama
from huggingface_hub import hf_hub_download
import torch
import numpy as np
from transformers import BertTokenizer, BertForTokenClassification

# llama.cpp 로그 레벨 설정 (환경 변수로 제어)
os.environ["LLAMA_LOG_LEVEL"] = "2"  # 0=verbose, 1=info, 2=warn, 3=error
os.environ["GGML_LOG_LEVEL"] = "2"

# 로깅 설정 - 불필요한 로그 줄이기
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

# 외부 라이브러리 로깅 레벨 조정
logging.getLogger("httpx").setLevel(logging.WARNING)
logging.getLogger("chromadb").setLevel(logging.WARNING) 
logging.getLogger("sentence_transformers").setLevel(logging.WARNING)
logging.getLogger("transformers").setLevel(logging.WARNING)
logging.getLogger("torch").setLevel(logging.WARNING)
logging.getLogger("watchfiles").setLevel(logging.WARNING)  # 파일 변경 감지 로그 제거
logging.getLogger("uvicorn.access").setLevel(logging.WARNING)  # 기본 액세스 로그 제거

logger = logging.getLogger(__name__)

# API 요청 처리 시간 로깅 미들웨어
class RequestTimingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # 정적 파일과 docs 요청은 로깅하지 않음
        skip_paths = ["/favicon.ico", "/docs", "/redoc", "/openapi.json"]
        if any(request.url.path.startswith(path) for path in skip_paths):
            return await call_next(request)
        
        start_time = time.time()
        
        # 요청 처리
        response = await call_next(request)
        
        # 처리 시간 계산
        process_time = time.time() - start_time
        
        # 클라이언트 IP 추출
        client_ip = request.client.host if request.client else "unknown"
        
        # HTTP 메서드와 경로
        method = request.method
        path = request.url.path
        
        # 상태별 로그 레벨 조정
        if response.status_code >= 500:
            log_level = "ERROR"
        elif response.status_code >= 400:
            log_level = "WARNING"
        else:
            log_level = "INFO"
        
        # 처리 시간에 따른 표시
        if process_time < 0.1:
            speed_info = "[F]"  # Fast
        elif process_time < 1.0:
            speed_info = "[N]"  # Normal
        elif process_time < 5.0:
            speed_info = "[S]"  # Slow
        else:
            speed_info = "[X]"  # Very Slow
        
        # 로그 메시지 생성
        log_message = f"{speed_info} {method} {path} - {response.status_code} - {process_time:.3f}s - {client_ip}"
        
        # 로그 출력
        if log_level == "ERROR":
            logger.error(log_message)
        elif log_level == "WARNING":
            logger.warning(log_message)
        else:
            logger.info(log_message)
        
        return response

# 환경 변수 로드 (조용히)
load_dotenv()

# 기존 drug_ingestor.py와 동일한 설정
CHROMADB_HOST = os.getenv("CHROMADB_HOST", "localhost")
CHROMADB_PORT = int(os.getenv("CHROMADB_PORT", "8000"))
CHROMADB_COLLECTION_NAME = os.getenv("CHROMADB_COLLECTION_NAME", "drug_information")
EMBEDDING_MODEL_NAME = os.getenv("EMBEDDING_MODEL_NAME", "upskyy/bge-m3-korean")


# Google Vision API 설정
GOOGLE_VISION_API_KEY = os.getenv("GOOGLE_VISION_API_KEY")
DRUG_DETECTION_THRESHOLD = float(os.getenv("DRUG_DETECTION_THRESHOLD", 0.7))

# Gemma 모델 설정
GEMMA_REPO_ID = "MaziyarPanahi/gemma-3-1b-it-GGUF"
GEMMA_MODEL_FILENAME = "gemma-3-1b-it.Q4_K_M.gguf"
GEMMA_LOCAL_MODEL_DIR = "gemma-3-1b-it-GGUF"

# Llama-3.2 Korean Bllossom 모델 설정
LLAMA_MODEL_FILENAME = "llama-3.2-Korean-Bllossom-3B-gguf-Q4_K_M.gguf"
LLAMA_LOCAL_MODEL_DIR = "llama-3.2-Korean-Bllossom-3B-gguf-Q4_K_M"

# 공통 설정
BACKUP_MODEL_DIR = "models"

# 하드웨어 설정 (GPU 최적화)
MAX_GPU_LAYERS = int(os.getenv("MAX_GPU_LAYERS", "-1"))  # GPU에 모든 레이어 오프로드 시도 (-1 = 모든 레이어)
CONTEXT_SIZE = int(os.getenv("CONTEXT_SIZE", "4096"))  # GPU용으로 컨텍스트 크기 증대
N_BATCH = int(os.getenv("N_BATCH", "512"))  # GPU용으로 배치 크기 증대
N_THREADS = int(os.getenv("N_THREADS", "8"))  # GPU 사용 시에도 일부 CPU 연산 최적화

# API 기본값
MAX_TOKENS_DEFAULT = int(os.getenv("MAX_TOKENS_DEFAULT", "512"))
TEMPERATURE_DEFAULT = float(os.getenv("TEMPERATURE_DEFAULT", "0.7"))

# 모델 인스턴스를 저장할 전역 딕셔너리
llm_instances: Dict[str, Optional[Llama]] = {
    "gemma": None,
    "llama": None
}

# KM-BERT 모델 인스턴스를 저장할 전역 변수
kmbert_model = None
kmbert_tokenizer = None

# LLM 관련 함수들
def find_local_model(model_type: str) -> Optional[str]:
    """
    로컬에서 모델 파일을 찾습니다.
    
    Args:
        model_type: "gemma" 또는 "llama"
    
    Returns:
        str: 모델 파일의 절대 경로 또는 None
    """
    current_dir = os.getcwd()
    
    if model_type == "gemma":
        model_filename = GEMMA_MODEL_FILENAME
        local_model_dir = GEMMA_LOCAL_MODEL_DIR
    elif model_type == "llama":
        model_filename = LLAMA_MODEL_FILENAME
        local_model_dir = LLAMA_LOCAL_MODEL_DIR
    else:
        logger.error(f"지원하지 않는 모델 타입: {model_type}")
        return None
    
    # 우선순위 1: 해당 모델의 로컬 디렉토리
    local_path = os.path.join(current_dir, local_model_dir, model_filename)
    if os.path.exists(local_path):
        logger.info(f"로컬 모델 파일 발견: {local_path}")
        return local_path
    
    # 우선순위 2: models 디렉토리
    backup_path = os.path.join(current_dir, BACKUP_MODEL_DIR, model_filename)
    if os.path.exists(backup_path):
        logger.info(f"백업 위치에서 모델 파일 발견: {backup_path}")
        return backup_path
    
    logger.warning(f"로컬에서 {model_type} 모델 파일 '{model_filename}'을 찾을 수 없습니다.")
    return None

def download_model_if_needed(model_type: str) -> str:
    """
    필요시 모델을 다운로드하고 경로를 반환합니다.
    
    Args:
        model_type: "gemma" 또는 "llama"
    
    Returns:
        str: 모델 파일의 절대 경로
        
    Raises:
        HTTPException: 모델 다운로드 실패 시
    """
    # 먼저 로컬 파일 확인
    local_model_path = find_local_model(model_type)
    if local_model_path:
        return local_model_path
    
    # Llama 모델은 다운로드 지원하지 않음 (로컬에서만 사용)
    if model_type == "llama":
        error_msg = f"Llama 모델을 찾을 수 없습니다. {LLAMA_LOCAL_MODEL_DIR} 디렉토리에 {LLAMA_MODEL_FILENAME} 파일을 배치해주세요."
        logger.error(error_msg)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=error_msg
        )
    
    # Gemma 모델은 Hugging Face에서 다운로드
    if model_type == "gemma":
        logger.info(f"로컬에서 Gemma 모델을 찾을 수 없어 다운로드를 시작합니다: {GEMMA_MODEL_FILENAME}")
        
        try:
            model_dir = os.path.join(os.getcwd(), BACKUP_MODEL_DIR)
            os.makedirs(model_dir, exist_ok=True)
            
            downloaded_path = hf_hub_download(
                repo_id=GEMMA_REPO_ID,
                filename=GEMMA_MODEL_FILENAME,
                local_dir=model_dir,
                local_dir_use_symlinks=False
            )
            
            logger.info(f"Gemma 모델 다운로드 완료: {downloaded_path}")
            return downloaded_path
            
        except Exception as e:
            error_msg = f"Gemma 모델 다운로드 실패: {str(e)}"
            logger.error(error_msg)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=error_msg
            )

def get_llm(model_type: str = "gemma") -> Llama:
    """
    로드된 LLM 인스턴스를 반환하는 의존성 함수
    
    Args:
        model_type: "gemma" 또는 "llama"
    
    Returns:
        Llama: 로드된 모델 인스턴스
        
    Raises:
        HTTPException: 모델이 로드되지 않은 경우
    """
    if model_type not in llm_instances:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"지원하지 않는 모델 타입: {model_type}"
        )
    
    if llm_instances[model_type] is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"{model_type.upper()} 모델이 로드되지 않았습니다. 모델 파일이 있는지 확인해주세요."
        )
    return llm_instances[model_type]

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    FastAPI 애플리케이션의 생명주기를 관리합니다.
    시작 시 모델을 로드하고, 종료 시 리소스를 정리합니다.
    """
    # 전역 변수 초기화
    global chroma_client, collection, embedding_function_instance
    
    logger.info("=" * 50)
    logger.info("🚀 RAG 통합 서비스 시작 (ChromaDB + LLM)")
    logger.info("=" * 50)
    
    # 1. python-dotenv 환경변수 로딩
    logger.info("🔄 [ python-dotenv ] 환경변수 로딩 중...")
    logger.info("✅ [ python-dotenv ] 환경변수 로딩 완료")
    logger.info("=" * 50)
    
    # 2. ChromaDB 연결
    logger.info(f"🔄 [ ChromaDB ] 벡터 DB 연결 중... http://{CHROMADB_HOST}:{CHROMADB_PORT}")
    try:
        chroma_client = chromadb.HttpClient(host=CHROMADB_HOST, port=CHROMADB_PORT)
        
        # 연결 테스트를 위해 컬렉션 목록 조회
        collections = chroma_client.list_collections()
        collection_names = [col.name for col in collections]
        
        # 임베딩 함수 초기화
        embedding_function_instance = KoreanEmbeddingFunction(EMBEDDING_MODEL_NAME)
        
        # 컬렉션 연결
        if CHROMADB_COLLECTION_NAME in collection_names:
            collection = chroma_client.get_collection(
                name=CHROMADB_COLLECTION_NAME,
                embedding_function=embedding_function_instance
            )
        else:
            collection = None
            
        logger.info("✅ [ ChromaDB ] 벡터 DB 연결 성공")
    except Exception as e:
        logger.warning(f"⚠️ [ ChromaDB ] 벡터 DB 연결 실패: {e}")
        chroma_client = None
        collection = None
        embedding_function_instance = None
    logger.info("=" * 50)
    
    # 3. NVIDIA GPU 환경 확인
    logger.info("🔄 [ NVIDIA ] GPU 설치 환경 확인 중...")
    hardware_mode = "GPU" if MAX_GPU_LAYERS != 0 else "CPU"
    if hardware_mode == "GPU":
        try:
            import subprocess
            result = subprocess.run(['nvidia-smi', '--query-gpu=name,memory.total', '--format=csv,noheader,nounits'], 
                                  capture_output=True, text=True, timeout=5)
            if result.returncode == 0 and result.stdout.strip():
                gpu_info = result.stdout.strip().split('\n')[0]
                gpu_name, gpu_memory = gpu_info.split(', ')
                logger.info(f"✅ [ NVIDIA ] GPU 모드 활성화 완료 - {gpu_name.strip()} VRAM {gpu_memory.strip()}MB")
            else:
                logger.info("✅ [ NVIDIA ] GPU 모드 활성화 완료 - GPU 정보 확인 불가")
        except:
            logger.info("✅ [ NVIDIA ] GPU 모드 활성화 완료 - GPU 정보 확인 불가")
    else:
        logger.info("✅ [ NVIDIA ] CPU 모드 활성화 완료")
    logger.info("=" * 50)
    
    # 4. KM-BERT 모델 로딩
    try:
        logger.info("🔄 KM-BERT 모델 로딩 중...")
        global kmbert_model, kmbert_tokenizer
        
        # KM-BERT 모델 경로 확인
        kmbert_model_path = os.path.join(os.getcwd(), "km-bert")
        if os.path.exists(kmbert_model_path):
            # KM-BERT 토크나이저 로딩
            kmbert_tokenizer = BertTokenizer.from_pretrained(kmbert_model_path, do_lower_case=False)
            
            # KM-BERT NER 모델 로딩 (원본 모델은 7개 라벨 사용)
            kmbert_model = BertForTokenClassification.from_pretrained(kmbert_model_path, num_labels=7)
            
            # 평가 모드로 설정
            kmbert_model.eval()
            
            logger.info("✅ KM-BERT 모델 로딩 완료")
        else:
            logger.warning("⚠️ KM-BERT 모델을 찾을 수 없습니다. km-bert 디렉토리를 확인해주세요.")
    except Exception as e:
        logger.warning(f"⚠️ KM-BERT 모델 로딩 실패: {e}")
    logger.info("=" * 50)
    
    try:
        # 5. Gemma 모델 로딩
        try:
            logger.info(f"🔄 Gemma 모델 로딩 중... ({hardware_mode} 모드)")
            gemma_model_path = download_model_if_needed("gemma")
            
            # Gemma 모델 로딩 (로그 억제)
            import sys
            from io import StringIO
            
            original_stderr = sys.stderr
            sys.stderr = StringIO()
            try:
                gemma_llm = Llama(
                    model_path=gemma_model_path,
                    n_gpu_layers=MAX_GPU_LAYERS,
                    n_ctx=CONTEXT_SIZE,
                    n_batch=N_BATCH,
                    n_threads=N_THREADS,
                    verbose=False,
                    chat_format="gemma",
                    use_mlock=True,
                    use_mmap=True,
                    logits_all=False,
                )
            finally:
                sys.stderr = original_stderr
            
            llm_instances["gemma"] = gemma_llm
            logger.info(f"✅ Gemma 모델 로딩 완료 ({hardware_mode} 모드)")
        except Exception as e:
            logger.warning(f"⚠️ Gemma 모델 로딩 실패: {e}")
        logger.info("=" * 50)
        
        # 6. Llama 모델 로딩 (선택적)
        try:
            llama_model_path = find_local_model("llama")
            if llama_model_path:
                logger.info(f"🔄 Llama 모델 로딩 중... ({hardware_mode} 모드)")
                
                original_stderr = sys.stderr
                sys.stderr = StringIO()
                try:
                    llama_llm = Llama(
                        model_path=llama_model_path,
                        n_gpu_layers=MAX_GPU_LAYERS,
                        n_ctx=CONTEXT_SIZE,
                        n_batch=N_BATCH,
                        n_threads=N_THREADS,
                        verbose=False,
                        chat_format="llama-3",
                        use_mlock=True,
                        use_mmap=True,
                        logits_all=False,
                    )
                finally:
                    sys.stderr = original_stderr
                
                llm_instances["llama"] = llama_llm
                logger.info(f"✅ Llama 모델 로딩 완료 ({hardware_mode} 모드)")
            else:
                logger.info("⚠️ Llama 모델을 찾을 수 없습니다. Gemma 모델만 사용합니다.")
        except Exception as e:
            logger.warning(f"⚠️ Llama 모델 로딩 실패: {e}. Gemma 모델만 사용합니다.")
        logger.info("=" * 50)
        
        # 7. 서비스 준비 완료
        logger.info("✅ 통합 서비스 준비 완료 - http://0.0.0.0:9090")
        
        yield
        
    except Exception as e:
        logger.error(f"❌ 서비스 시작 실패: {e}")
        yield
    finally:
        # 정리 작업
        llm_instances["gemma"] = None
        llm_instances["llama"] = None
        if 'kmbert_model' in globals():
            globals()['kmbert_model'] = None
        if 'kmbert_tokenizer' in globals():
            globals()['kmbert_tokenizer'] = None
        logger.info("🛑 통합 서비스 종료 - 리소스 정리 완료")

# FastAPI 앱 생성
app = FastAPI(
    title="🤖 Drug Information & AI Chat API",
    description="약제 정보 검색 및 LLM 분석 통합 API",
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# 미들웨어 추가
# 1. 요청 처리 시간 로깅 미들웨어 (가장 먼저 추가)
app.add_middleware(RequestTimingMiddleware)

# 2. CORS 미들웨어 추가 (웹 클라이언트 지원)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 프로덕션에서는 특정 도메인으로 제한 권장
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Jinja2 템플릿 설정
templates = Jinja2Templates(directory="templates")

# 응답 모델 정의
class DrugInfo(BaseModel):
    id: str
    score: float
    품목명: Optional[str] = None  # 파싱된 깔끔한 품목명
    상세내용: Optional[str] = None  # 괄호 안 내용
    용량: Optional[str] = None  # 용량 정보
    원본품목명: Optional[str] = None  # 원본 품목명
    업소명: Optional[str] = None
    성상: Optional[str] = None
    의약품제형: Optional[str] = None
    metadata: Dict[str, Any]

class SearchResponse(BaseModel):
    query: str
    results: List[DrugInfo]
    total_found: int

class SearchRequest(BaseModel):
    query: str
    limit: Optional[int] = 5

class HealthCheckResponse(BaseModel):
    status: str
    chromadb_connected: bool
    collection_exists: bool
    message: str

class CountResponse(BaseModel):
    collection_name: str
    total_count: int

# === LLM API 관련 Pydantic 모델들 ===

class ChatRequest(BaseModel):
    """채팅 요청 모델"""
    message: str = Field(
        ..., 
        description="사용자 메시지", 
        example="안녕하세요! 파이썬에서 리스트와 튜플의 차이점을 설명해주세요.",
        min_length=1,
        max_length=2000
    )
    max_tokens: int = Field(
        default=MAX_TOKENS_DEFAULT,
        ge=1,
        le=2048,
        description="생성할 최대 토큰 수 (1-2048)"
    )
    temperature: float = Field(
        default=TEMPERATURE_DEFAULT,
        ge=0.0,
        le=2.0,
        description="생성 온도 - 낮을수록 일관성, 높을수록 창의성 (0.0-2.0)"
    )

class ChatResponse(BaseModel):
    """채팅 응답 모델"""
    response: str = Field(..., description="AI 응답")
    tokens_used: int = Field(..., description="사용된 총 토큰 수")
    model_info: Dict[str, Any] = Field(..., description="모델 정보")

class HealthResponse(BaseModel):
    """상태 확인 응답 모델"""
    status: str = Field(..., description="서비스 상태")
    model_loaded: bool = Field(..., description="모델 로드 상태")
    model_name: str = Field(..., description="로드된 모델명")
    model_path: Optional[str] = Field(None, description="모델 파일 경로")
    config: Dict[str, Any] = Field(..., description="현재 설정 정보")

class DrugAnalysisRequest(BaseModel):
    """약물 분석 요청 모델"""
    drug_data: List[Dict[str, Any]] = Field(
        ..., 
        description="탐지된 약물 데이터 배열",
        example=[
            {
                "id": "202106092",
                "score": 0.8716,
                "품목명": "타이레놀정",
                "상세내용": "아세트아미노펜",
                "용량": "500밀리그람",
                "원본품목명": "타이레놀정500밀리그람(아세트아미노펜)",
                "업소명": "한국존슨앤드존슨판매(유)",
                "성상": "흰색의장방형필름코팅정제",
                "의약품제형": "장방형"
            }
        ]
    )

class WarningResponse(BaseModel):
    """복약 주의사항 응답 모델"""
    warning: str = Field(..., description="생성된 통합 복약 주의사항")
    tokens_used: int = Field(..., description="생성에 사용된 토큰 수")

class ServiceInfo(BaseModel):
    """서비스 정보 모델"""
    service_name: str = Field(..., description="서비스 이름")
    version: str = Field(..., description="버전")
    model: str = Field(..., description="사용 중인 모델")
    endpoints: List[str] = Field(..., description="사용 가능한 엔드포인트")
    documentation: Dict[str, str] = Field(..., description="문서 링크")


class OCRDrugDetectionResponse(BaseModel):
    ocr_text: str
    detected_words: List[str]
    drug_candidates: List[DrugInfo]
    best_match: Optional[DrugInfo] = None
    detection_summary: str

class DrugRecommendationRequest(BaseModel):
    drug_data: str = Field(..., description="약물 데이터 (검색 결과 또는 특정 약물명)")
    
class DrugRecommendationResponse(BaseModel):
    drug_info: Dict[str, Any] = Field(..., description="약물 정보")
    precautions: List[str] = Field(..., description="복약 시 주의사항")
    recommendations: List[str] = Field(..., description="복약 권장사항")
    side_effects: List[str] = Field(..., description="부작용 정보")
    contraindications: List[str] = Field(..., description="금기사항")

class DrugDataAnalysisRequest(BaseModel):
    drug_data: List[DrugInfo] = Field(..., description="탐지된 약물 데이터 배열")

class DrugDataAnalysisResponse(BaseModel):
    drug_recap: str = Field(..., description="약물 데이터 요약")
    drug_warnings: str = Field(..., description="복약시 주의사항")

class KMBERTNERRequest(BaseModel):
    """KM-BERT NER 요청 모델"""
    image: UploadFile = Field(..., description="분석할 이미지 파일")

class EntityInfo(BaseModel):
    """개체명 정보 모델"""
    text: str = Field(..., description="개체명 텍스트")
    label: str = Field(..., description="개체명 라벨 (BD, DS, ST)")
    confidence: float = Field(..., description="신뢰도 점수")
    start_pos: int = Field(..., description="시작 위치")
    end_pos: int = Field(..., description="끝 위치")

class KMBERTNERResponse(BaseModel):
    """KM-BERT NER 응답 모델"""
    ocr_text: str = Field(..., description="OCR로 추출된 전체 텍스트")
    entities: List[EntityInfo] = Field(..., description="탐지된 의료 개체명 목록")
    entity_count: int = Field(..., description="탐지된 개체명 개수")
    processing_time: float = Field(..., description="처리 시간(초)")

# 임베딩 함수 (drug_ingestor.py와 동일)
class KoreanEmbeddingFunction(embedding_functions.EmbeddingFunction):
    def __init__(self, model_name: str):
        try:
            from sentence_transformers import SentenceTransformer
            # 로딩 메시지 숨기기
            import os
            os.environ['TOKENIZERS_PARALLELISM'] = 'false'
            self.model = SentenceTransformer(model_name)
            logger.debug(f"임베딩 모델 '{model_name}' 로드 완료.")
        except Exception as e:
            logger.error(f"임베딩 모델 로드 중 오류 발생: {e}")
            raise

    def __call__(self, input: chromadb.Documents) -> chromadb.Embeddings:
        embeddings = self.model.encode(input, convert_to_numpy=True).tolist()
        return embeddings

# OCR 및 약품 검색 함수들
def perform_ocr_with_google_vision(image_content: bytes) -> str:
    """
    Google Vision API를 사용하여 이미지에서 텍스트를 추출합니다.
    """
    if not GOOGLE_VISION_API_KEY:
        raise HTTPException(status_code=500, detail="Google Vision API 키가 설정되지 않았습니다")
    
    try:
        # API 키를 사용하는 경우 (REST API 방식)
        if not GOOGLE_VISION_API_KEY.endswith('.json'):
            # REST API를 사용한 Vision API 호출
            import requests
            import base64
            
            # 이미지를 base64로 인코딩
            image_base64 = base64.b64encode(image_content).decode('utf-8')
            
            # Google Vision API REST 엔드포인트 호출
            url = f"https://vision.googleapis.com/v1/images:annotate?key={GOOGLE_VISION_API_KEY}"
            
            payload = {
                "requests": [
                    {
                        "image": {
                            "content": image_base64
                        },
                        "features": [
                            {
                                "type": "TEXT_DETECTION"
                            }
                        ]
                    }
                ]
            }
            
            response = requests.post(url, json=payload)
            response_data = response.json()
            
            if response.status_code != 200:
                raise HTTPException(status_code=500, detail=f"Google Vision API 오류: {response_data}")
            
            # 응답에서 텍스트 추출
            if 'responses' in response_data and len(response_data['responses']) > 0:
                if 'textAnnotations' in response_data['responses'][0]:
                    return response_data['responses'][0]['textAnnotations'][0]['description']
                else:
                    return ""
            else:
                return ""
        else:
            # 서비스 계정 JSON 파일을 사용하는 경우
            from google.cloud import vision
            
            os.environ['GOOGLE_APPLICATION_CREDENTIALS'] = GOOGLE_VISION_API_KEY
            client = vision.ImageAnnotatorClient()
            
            # 이미지를 Vision API 형식으로 변환
            image = vision.Image(content=image_content)
            
            # OCR 수행
            response = client.text_detection(image=image)
            texts = response.text_annotations
            
            if response.error.message:
                raise HTTPException(status_code=500, detail=f"Google Vision API 오류: {response.error.message}")
            
            # 전체 텍스트 추출 (첫 번째 annotation이 전체 텍스트)
            if texts:
                return texts[0].description
            else:
                return ""
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OCR 처리 중 오류 발생: {str(e)}")

def extract_dosage_info(word: str) -> tuple[str, str]:
    """
    단어에서 용량 정보를 추출합니다.
    
    Returns:
        tuple: (품목명, 용량정보)
    """
    import re
    
    # 다양한 용량 패턴 정의
    dosage_patterns = [
        r'(\d+(?:\.\d+)?)\s*(?:mg|밀리그램|밀리그람|MG)',  # 80mg, 160밀리그램
        r'(\d+(?:\.\d+)?)\s*(?:g|그람|그램|G)',           # 1g, 2그람
        r'(\d+(?:\.\d+)?)\s*(?:μg|마이크로그램|MCG)',      # 100μg
        r'(\d+(?:\.\d+)?)\s*/\s*(\d+(?:\.\d+)?)',        # 5/100, 80/25
        r'(\d+(?:\.\d+)?)\s*(?:정|캡슐|알)',              # 1정, 2캡슐
    ]
    
    extracted_dosage = ""
    drug_name = word
    
    for pattern in dosage_patterns:
        match = re.search(pattern, word, re.IGNORECASE)
        if match:
            # 용량 정보 추출
            if '/' in pattern:  # 복합 용량의 경우
                extracted_dosage = f"{match.group(1)}/{match.group(2)}"
            else:
                extracted_dosage = match.group(1)
            
            # 약품명에서 용량 부분 제거
            drug_name = re.sub(pattern, '', word, flags=re.IGNORECASE).strip()
            break
    
    # 추가적으로 숫자+단위가 끝에 있는 경우 처리
    if not extracted_dosage:
        # 끝에 숫자가 있는 경우 (예: 발사르텔정80)
        match = re.search(r'(\d+(?:\.\d+)?)$', word)
        if match:
            extracted_dosage = match.group(1)
            drug_name = re.sub(r'\d+(?:\.\d+)?$', '', word).strip()
    
    return drug_name, extracted_dosage

def normalize_dosage(dosage_str: str) -> str:
    """
    용량 문자열을 정규화합니다.
    """
    if not dosage_str:
        return ""
    
    import re
    
    # mg, 밀리그램 등을 mg로 통일
    normalized = re.sub(r'(밀리그램|밀리그람|MG)', 'mg', dosage_str, flags=re.IGNORECASE)
    # g, 그람 등을 g로 통일  
    normalized = re.sub(r'(그람|그램|G)', 'g', normalized, flags=re.IGNORECASE)
    # 공백 제거
    normalized = re.sub(r'\s+', '', normalized)
    
    return normalized.lower()

def search_drug_by_word(word: str, collection) -> Optional[DrugInfo]:
    """
    단일 단어로 약품을 검색합니다.
    용량 정보가 포함된 경우 2단계 검색을 수행합니다:
    1. 품목명으로 상위 3개 검색
    2. 용량 정보로 최적 매칭 선택
    """
    try:
        # 단어 길이가 너무 짧으면 스킵
        if len(word.strip()) < 2:
            return None
        
        # 용량 정보 추출
        drug_name, extracted_dosage = extract_dosage_info(word)
        
        
        # 용량 정보가 있는 경우 2단계 검색
        if extracted_dosage and drug_name != word:
            return search_with_dosage_matching(drug_name, extracted_dosage, collection)
        
        # 용량 정보가 없는 경우 기존 방식으로 검색
        results = collection.query(
            query_texts=[word],
            n_results=1,
            include=['documents', 'metadatas', 'distances']
        )
        
        if results['ids'] and len(results['ids'][0]) > 0:
            similarity_score = 1.0 - results['distances'][0][0]
            
            # 임계값 이상인 경우만 약품으로 판단
            if similarity_score >= DRUG_DETECTION_THRESHOLD:
                metadata = results['metadatas'][0][0]
                return DrugInfo(
                    id=results['ids'][0][0],
                    score=round(similarity_score, 4),
                    품목명=metadata.get('품목명'),
                    상세내용=metadata.get('상세내용'),
                    용량=metadata.get('용량'),
                    원본품목명=metadata.get('원본품목명'),
                    업소명=metadata.get('업소명'),
                    성상=metadata.get('성상'),
                    의약품제형=metadata.get('의약품제형'),
                    metadata=metadata
                )
        
        return None
        
    except Exception as e:
        print(f"단어 '{word}' 검색 중 오류: {e}")
        return None

def search_with_dosage_matching(drug_name: str, target_dosage: str, collection) -> Optional[DrugInfo]:
    """
    품목명으로 상위 3개를 검색한 후, 용량 정보로 최적 매칭을 찾습니다.
    """
    try:
        # 1단계: 품목명으로 상위 3개 검색
        results = collection.query(
            query_texts=[drug_name],
            n_results=3,
            include=['documents', 'metadatas', 'distances']
        )
        
        if not results['ids'] or len(results['ids'][0]) == 0:
            return None
        
        candidates = []
        for i in range(len(results['ids'][0])):
            similarity_score = 1.0 - results['distances'][0][i]
            
            # 임계값 이상인 경우만 고려
            if similarity_score >= DRUG_DETECTION_THRESHOLD:
                metadata = results['metadatas'][0][i]
                candidates.append({
                    'id': results['ids'][0][i],
                    'score': similarity_score,
                    'metadata': metadata,
                    'dosage': metadata.get('용량', '')
                })
        
        if not candidates:
            return None
        
        
        # 2단계: 용량 정보로 최적 매칭 찾기
        target_dosage_normalized = normalize_dosage(target_dosage)
        best_candidate = None
        best_dosage_match_score = 0
        
        for candidate in candidates:
            candidate_dosage = normalize_dosage(candidate['dosage'])
            
            # 용량 매칭 점수 계산
            dosage_match_score = calculate_dosage_similarity(target_dosage_normalized, candidate_dosage)
            
            
            # 용량 매칭 점수가 높은 것을 우선 선택
            if dosage_match_score > best_dosage_match_score:
                best_dosage_match_score = dosage_match_score
                best_candidate = candidate
            # 용량 매칭 점수가 같다면 품목명 유사도가 높은 것 선택
            elif dosage_match_score == best_dosage_match_score and best_candidate:
                if candidate['score'] > best_candidate['score']:
                    best_candidate = candidate
        
        # 용량 매칭이 전혀 안되는 경우 품목명 유사도가 가장 높은 것 선택
        if best_dosage_match_score == 0:
            best_candidate = max(candidates, key=lambda x: x['score'])
        
        if best_candidate:
            metadata = best_candidate['metadata']
            return DrugInfo(
                id=best_candidate['id'],
                score=round(best_candidate['score'], 4),
                품목명=metadata.get('품목명'),
                상세내용=metadata.get('상세내용'),
                용량=metadata.get('용량'),
                원본품목명=metadata.get('원본품목명'),
                업소명=metadata.get('업소명'),
                성상=metadata.get('성상'),
                의약품제형=metadata.get('의약품제형'),
                metadata=metadata
            )
        
        return None
        
    except Exception as e:
        print(f"용량 매칭 검색 중 오류: {e}")
        return None

def calculate_dosage_similarity(target: str, candidate: str) -> float:
    """
    두 용량 정보의 유사도를 계산합니다.
    """
    if not target or not candidate:
        return 0.0
    
    # 정확히 일치하는 경우
    if target == candidate:
        return 1.0
    
    # 숫자 부분만 추출해서 비교
    import re
    target_numbers = re.findall(r'\d+(?:\.\d+)?', target)
    candidate_numbers = re.findall(r'\d+(?:\.\d+)?', candidate)
    
    if not target_numbers or not candidate_numbers:
        return 0.0
    
    # 첫 번째 숫자가 일치하는 경우 높은 점수
    if target_numbers[0] == candidate_numbers[0]:
        return 0.8
    
    # 숫자가 포함되어 있는 경우 부분 점수
    for t_num in target_numbers:
        if t_num in candidate_numbers:
            return 0.5
    
    return 0.0

def detect_drugs_from_ocr_text(ocr_text: str, collection) -> Dict[str, Any]:
    """
    OCR 텍스트에서 약품을 탐지하고 결과를 반환합니다.
    """
    # 텍스트를 공백 기준으로 분할하고 정리
    words = [word.strip() for word in ocr_text.split() if word.strip()]
    
    # 각 단어별로 약품 검색 수행
    drug_candidates = []
    detected_words = []
    
    for word in words:
        drug_info = search_drug_by_word(word, collection)
        if drug_info:
            drug_candidates.append(drug_info)
            detected_words.append(word)
    
    # 가장 높은 점수의 약품을 최선의 매치로 선택
    best_match = None
    if drug_candidates:
        best_match = max(drug_candidates, key=lambda x: x.score)
    
    # 탐지 요약 생성 및 로그 출력
    summary = f"OCR에서 {len(words)}개 단어 추출, {len(drug_candidates)}개 약품 후보 탐지"
    if best_match:
        summary += f", 최고 매치: {best_match.품목명} (점수: {best_match.score})"
    
    # 백엔드 로그: 탐지된 약품 개수만 출력
    logger.debug(f"약품 탐지 결과: {len(drug_candidates)}개 약품 후보 발견")
    
    return {
        "ocr_text": ocr_text,
        "detected_words": detected_words,
        "drug_candidates": drug_candidates,
        "best_match": best_match,
        "detection_summary": summary
    }

# 전역 변수
chroma_client = None
collection = None
embedding_function_instance = None


def get_collection_with_embedding(collection_name: str):
    """컬렉션을 가져오는 헬퍼 함수 - 로깅 최소화"""
    global chroma_client, embedding_function_instance
    
    if not chroma_client:
        # ChromaDB 클라이언트 재연결 시도
        try:
            logger.debug(f"ChromaDB 클라이언트 재연결 시도: {CHROMADB_HOST}:{CHROMADB_PORT}")
            chroma_client = chromadb.HttpClient(host=CHROMADB_HOST, port=CHROMADB_PORT)
        except Exception as conn_error:
            raise HTTPException(status_code=500, detail=f"ChromaDB 클라이언트 연결 실패: {str(conn_error)}")
    
    if not embedding_function_instance:
        try:
            logger.debug(f"임베딩 함수 초기화 중: {EMBEDDING_MODEL_NAME}")
            embedding_function_instance = KoreanEmbeddingFunction(EMBEDDING_MODEL_NAME)
        except Exception as embed_error:
            raise HTTPException(status_code=500, detail=f"임베딩 함수 초기화 실패: {str(embed_error)}")
    
    try:
        # 먼저 컬렉션이 존재하는지 확인
        collections = chroma_client.list_collections()
        available_collections = [col.name for col in collections]
        logger.debug(f"사용 가능한 컬렉션: {available_collections}")
        
        if collection_name not in available_collections:
            raise HTTPException(
                status_code=404, 
                detail=f"컬렉션 '{collection_name}'이 존재하지 않습니다. 사용 가능한 컬렉션: {available_collections}"
            )
        
        # 컬렉션 가져오기
        retrieved_collection = chroma_client.get_collection(
            name=collection_name,
            embedding_function=embedding_function_instance
        )
        
        logger.debug(f"컬렉션 '{collection_name}' 연결 성공. 문서 수: {retrieved_collection.count()}")
        return retrieved_collection
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"컬렉션 가져오기 실패: {str(e)}")
        raise HTTPException(status_code=500, detail=f"컬렉션 '{collection_name}' 연결 중 오류 발생: {str(e)}")

@app.post("/search", response_model=SearchResponse, tags=["💊 ChromaDB"])
async def search_drugs_by_name(request: SearchRequest):
    """
    1. 품목명을 기반으로 유사도가 높은 약제 정보 5개를 검색합니다.
    
    - **query**: 검색할 품목명 (예: "타이레놀", "감기약")
    - **limit**: 반환할 결과 수 (기본값: 5, 최대: 5로 고정)
    """
    # 컬렉션 동적 연결
    try:
        current_collection = collection if collection else get_collection_with_embedding(CHROMADB_COLLECTION_NAME)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"컬렉션 연결 실패: {str(e)}")
    
    # limit를 5로 고정
    limit = 5
    
    try:
        # ChromaDB에서 유사도 검색 수행
        results = current_collection.query(
            query_texts=[request.query],
            n_results=limit,
            include=['documents', 'metadatas', 'distances']
        )
        
        # 결과 포맷팅
        drug_results = []
        if results['ids'] and len(results['ids'][0]) > 0:
            for i in range(len(results['ids'][0])):
                metadata = results['metadatas'][0][i]
                drug_info = DrugInfo(
                    id=results['ids'][0][i],
                    score=round(1.0 - results['distances'][0][i], 4),  # 거리를 유사도 점수로 변환
                    품목명=metadata.get('품목명'),  # 파싱된 깔끔한 품목명
                    상세내용=metadata.get('상세내용'),
                    용량=metadata.get('용량'),
                    원본품목명=metadata.get('원본품목명'),
                    업소명=metadata.get('업소명'),
                    성상=metadata.get('성상'),
                    의약품제형=metadata.get('의약품제형'),
                    metadata=metadata
                )
                drug_results.append(drug_info)
        
        return SearchResponse(
            query=request.query,
            results=drug_results,
            total_found=len(drug_results)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"검색 중 오류 발생: {str(e)}")


@app.get("/health-chromadb", response_model=HealthCheckResponse, tags=["💊 ChromaDB"])
async def healthcheck():
    """
    3. ChromaDB 헬스체크 API - ChromaDB 연결 상태와 컬렉션 존재 여부를 확인합니다.
    """
    try:
        # ChromaDB 연결 상태 확인
        if not chroma_client:
            return HealthCheckResponse(
                status="error",
                chromadb_connected=False,
                collection_exists=False,
                message="ChromaDB 클라이언트가 초기화되지 않았습니다"
            )
        
        # 컬렉션 존재 여부 확인 (캐시된 collection 객체 우선 사용)
        try:
            if collection is not None:
                # 이미 로드된 컬렉션이 있으면 간단한 count만 수행
                try:
                    count = collection.count()
                    return HealthCheckResponse(
                        status="healthy",
                        chromadb_connected=True,
                        collection_exists=True,
                        message=f"ChromaDB 정상 작동 중. 컬렉션 '{CHROMADB_COLLECTION_NAME}'에 {count}개 문서 존재"
                    )
                except Exception:
                    # count 실패 시 연결은 되어있지만 문제가 있음
                    return HealthCheckResponse(
                        status="warning",
                        chromadb_connected=True,
                        collection_exists=True,
                        message=f"ChromaDB 연결됨. 컬렉션 '{CHROMADB_COLLECTION_NAME}' 액세스 중 문제 발생"
                    )
            else:
                # 컬렉션이 로드되지 않았으면 클라이언트만 확인
                collection_list = chroma_client.list_collections()
                collection_exists = any(col.name == CHROMADB_COLLECTION_NAME for col in collection_list)
                
                if collection_exists:
                    return HealthCheckResponse(
                        status="warning",
                        chromadb_connected=True,
                        collection_exists=True,
                        message=f"ChromaDB 연결됨. 컬렉션 '{CHROMADB_COLLECTION_NAME}'이 존재하나 로드되지 않음"
                    )
                else:
                    return HealthCheckResponse(
                        status="warning",
                        chromadb_connected=True,
                        collection_exists=False,
                        message=f"ChromaDB 연결됨. 하지만 컬렉션 '{CHROMADB_COLLECTION_NAME}'이 존재하지 않음"
                    )
                
        except Exception as collection_error:
            logger.debug(f"헬스체크 컬렉션 확인 중 오류: {collection_error}")
            return HealthCheckResponse(
                status="error",
                chromadb_connected=True,
                collection_exists=False,
                message=f"컬렉션 확인 중 오류: 서버 연결은 정상"
            )
            
    except Exception as e:
        logger.debug(f"헬스체크 중 전체 오류: {e}")
        return HealthCheckResponse(
            status="error",
            chromadb_connected=False,
            collection_exists=False,
            message=f"ChromaDB 연결 확인 실패"
        )

@app.get("/count", response_model=CountResponse, tags=["💊 ChromaDB"])
async def get_total_count():
    """
    2. ChromaDB 의약품 테이블의 전체 데이터 개수를 반환합니다.
    """
    try:
        current_collection = collection if collection else get_collection_with_embedding(CHROMADB_COLLECTION_NAME)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"컬렉션 연결 실패: {str(e)}")
    
    try:
        total_count = current_collection.count()
        return CountResponse(
            collection_name=CHROMADB_COLLECTION_NAME,
            total_count=total_count
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"데이터 개수 조회 중 오류 발생: {str(e)}")


@app.post("/detect-drug-from-image", response_model=OCRDrugDetectionResponse, tags=["💊 ChromaDB"])
async def detect_drug_from_image(file: UploadFile = File(...)):
    """
    4. 이미지 업로드를 통한 약품 탐지 API
    
    이미지를 업로드하면 Google Vision API로 OCR을 수행하고,
    추출된 텍스트에서 약품명을 탐지하여 ChromaDB에서 검색합니다.
    
    - **file**: 업로드할 이미지 파일 (JPG, PNG, GIF 등)
    - **threshold**: 약품 탐지 임계값 (기본값: 0.7)
    """
    # 파일 형식 검증
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="이미지 파일만 업로드 가능합니다")
    
    try:
        # 컬렉션 동적 연결
        current_collection = collection if collection else get_collection_with_embedding(CHROMADB_COLLECTION_NAME)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"컬렉션 연결 실패: {str(e)}")
    
    try:
        # 이미지 파일 읽기
        image_content = await file.read()
        
        # 이미지 크기 검증 (10MB 제한)
        if len(image_content) > 10 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="이미지 파일이 너무 큽니다 (최대 10MB)")
        
        # Google Vision API를 사용하여 OCR 수행
        ocr_text = perform_ocr_with_google_vision(image_content)
        
        if not ocr_text.strip():
            return OCRDrugDetectionResponse(
                ocr_text="",
                detected_words=[],
                drug_candidates=[],
                best_match=None,
                detection_summary="이미지에서 텍스트를 찾을 수 없습니다"
            )
        
        # OCR 텍스트에서 약품 탐지
        detection_result = detect_drugs_from_ocr_text(ocr_text, current_collection)
        
        return OCRDrugDetectionResponse(**detection_result)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"약품 탐지 중 오류 발생: {str(e)}")


def perform_kmbert_ner(text: str) -> List[EntityInfo]:
    """
    KM-BERT를 사용하여 텍스트에서 의료 개체명을 추출합니다.
    
    Args:
        text: 분석할 텍스트
        
    Returns:
        List[EntityInfo]: 탐지된 개체명 목록
    """
    
    if kmbert_model is None or kmbert_tokenizer is None:
        raise HTTPException(status_code=503, detail="KM-BERT 모델이 로드되지 않았습니다")
    
    # 원본 KM-BERT NER 라벨 매핑 (B-I-O 태그 방식)
    # 라벨 0-6: B-BD, I-BD, B-DS, I-DS, B-ST, I-ST, O
    label_map = {
        0: "BD",    # B-BD: Body part 시작
        1: "BD",    # I-BD: Body part 계속  
        2: "DS",    # B-DS: Disease/Symptom 시작
        3: "DS",    # I-DS: Disease/Symptom 계속
        4: "ST",    # B-ST: Treatment 시작 
        5: "ST",    # I-ST: Treatment 계속
        6: "O"      # O: Other (기타)
    }
    
    # B-I 태극 확인을 위한 매핑
    begin_labels = {0, 2, 4}  # B-BD, B-DS, B-ST
    inside_labels = {1, 3, 5}  # I-BD, I-DS, I-ST
    
    entities = []
    
    try:
        # 텍스트를 토큰화
        tokens = kmbert_tokenizer.tokenize(text)
        
        # 토큰이 너무 긴 경우 자르기 (BERT 모델 최대 길이 고려)
        max_length = 128
        if len(tokens) > max_length - 2:  # [CLS], [SEP] 토큰 고려
            tokens = tokens[:max_length - 2]
        
        # [CLS] 토큰 추가 및 토큰 ID 변환
        tokens = ["[CLS]"] + tokens + ["[SEP]"]
        token_ids = kmbert_tokenizer.convert_tokens_to_ids(tokens)
        
        # 텐서로 변환
        input_ids = torch.tensor([token_ids])
        attention_mask = torch.ones_like(input_ids)
        
        # 모델 추론
        with torch.no_grad():
            outputs = kmbert_model(input_ids=input_ids, attention_mask=attention_mask)
            predictions = torch.argmax(outputs.logits, dim=-1)
            probabilities = torch.softmax(outputs.logits, dim=-1)
        
        # 예측 결과 처리
        pred_labels = predictions[0].tolist()
        probs = probabilities[0].tolist()
        
        # 토큰별 결과를 원본 텍스트 위치에 매핑
        current_pos = 0
        current_entity = None
        entity_tokens = []
        entity_start = 0
        
        for i, (token, pred_label, token_probs) in enumerate(zip(tokens[1:-1], pred_labels[1:-1], probs[1:-1])):
            # [CLS], [SEP] 토큰 제외
            if token.startswith("##"):
                # 서브워드인 경우 현재 엔티티에 추가
                if current_entity is not None:
                    entity_tokens.append(token[2:])  # ## 제거
                current_pos += len(token[2:])
            else:
                # 이전 엔티티가 있으면 저장
                if current_entity is not None and current_entity != "O":
                    entity_text = "".join(entity_tokens)
                    confidence = max([p[current_entity] for p in entity_tokens_probs]) if entity_tokens_probs else 0.0
                    
                    entities.append(EntityInfo(
                        text=entity_text,
                        label=label_map[current_entity],
                        confidence=round(confidence, 4),
                        start_pos=entity_start,
                        end_pos=entity_start + len(entity_text)
                    ))
                
                # 새로운 토큰 처리
                predicted_label = pred_label
                confidence = max(token_probs)
                
                if predicted_label != 3:  # O(기타)가 아닌 경우
                    current_entity = predicted_label
                    entity_start = current_pos
                    entity_tokens = [token]
                    entity_tokens_probs = [token_probs]
                else:
                    current_entity = None
                    entity_tokens = []
                    entity_tokens_probs = []
                
                current_pos += len(token)
        
        # 마지막 엔티티 처리
        if current_entity is not None and current_entity != "O":
            entity_text = "".join(entity_tokens)
            confidence = max([p[current_entity] for p in entity_tokens_probs]) if entity_tokens_probs else 0.0
            
            entities.append(EntityInfo(
                text=entity_text,
                label=label_map[current_entity],
                confidence=round(confidence, 4),
                start_pos=entity_start,
                end_pos=entity_start + len(entity_text)
            ))
    
    except Exception as e:
        logger.error(f"KM-BERT NER 처리 중 오류: {e}")
        raise HTTPException(status_code=500, detail=f"NER 처리 중 오류: {str(e)}")
    
    return entities


@app.post("/kmbert-ner", response_model=KMBERTNERResponse, tags=["🧬 KM-BERT"])
async def kmbert_ner_analysis(file: UploadFile = File(...)):
    """
    이미지에서 텍스트를 추출하고 KM-BERT를 사용하여 의료 개체명 인식(NER)을 수행합니다.
    
    이 API는 다음 단계로 처리됩니다:
    1. Google Vision API를 사용하여 이미지에서 텍스트 추출 (OCR)
    2. KM-BERT 모델을 사용하여 의료 개체명 인식
    3. 탐지된 개체명과 라벨 정보를 JSON으로 반환
    
    지원하는 개체명 라벨:
    - **BD**: Body part (신체부위)
    - **DS**: Disease/Symptom (질병/증상)  
    - **ST**: Treatment (치료법)
    
    **file**: 분석할 이미지 파일 (JPG, PNG 등)
    """
    start_time = time.time()
    
    # 파일 형식 검증
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="이미지 파일만 업로드 가능합니다")
    
    try:
        # 이미지 파일 읽기
        image_content = await file.read()
        
        # 이미지 크기 검증 (10MB 제한)
        if len(image_content) > 10 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="이미지 파일이 너무 큽니다 (최대 10MB)")
        
        # Google Vision API를 사용하여 OCR 수행
        ocr_text = perform_ocr_with_google_vision(image_content)
        
        if not ocr_text.strip():
            return KMBERTNERResponse(
                ocr_text="",
                entities=[],
                entity_count=0,
                processing_time=round(time.time() - start_time, 3)
            )
        
        # KM-BERT NER 수행
        entities = perform_kmbert_ner(ocr_text)
        
        processing_time = round(time.time() - start_time, 3)
        
        logger.info(f"🧬 [KM-BERT] NER 분석 완료: {len(entities)}개 개체명 탐지 ({processing_time}초)")
        
        return KMBERTNERResponse(
            ocr_text=ocr_text,
            entities=entities,
            entity_count=len(entities),
            processing_time=processing_time
        )
        
    except HTTPException:
        raise
    except Exception as e:
        error_msg = f"KM-BERT NER 분석 중 오류: {str(e)}"
        logger.error(error_msg)
        raise HTTPException(status_code=500, detail=error_msg)


# === LLM API 엔드포인트들 ===

# LLM API 엔드포인트들 추가

@app.get("/llm-info", response_model=ServiceInfo, tags=["🤖 LLM Info"])
async def llm_service_info():
    """
    LLM 서비스 정보를 반환합니다.
    """
    return ServiceInfo(
        service_name="통합 Drug Information & AI Chat API",
        version="2.0.0",
        model="Gemma-3-1B + Llama-3.2-Korean-Bllossom-3B",
        endpoints=["/chat", "/chat/stream", "/drug-warning", "/drug-warning-llama", "/llm-health", "/llm-info"],
        documentation={
            "Swagger UI": "/docs",
            "ReDoc": "/redoc"
        }
    )

@app.get("/llm-health", response_model=HealthResponse, tags=["🤖 LLM Info"])
async def llm_health_check():
    """
    LLM 모델 상태 및 정보를 확인합니다.
    """
    gemma_loaded = llm_instances["gemma"] is not None
    llama_loaded = llm_instances["llama"] is not None
    
    models_status = []
    if gemma_loaded:
        models_status.append("Gemma-3-1B")
    if llama_loaded:
        models_status.append("Llama-3.2-Korean-Bllossom-3B")
    
    return HealthResponse(
        status="healthy" if (gemma_loaded or llama_loaded) else "loading",
        model_loaded=gemma_loaded or llama_loaded,
        model_name=", ".join(models_status) if models_status else "None",
        model_path=None,  # 다중 모델이므로 경로는 생략
        config={
            "execution_mode": "GPU_ACCELERATED" if MAX_GPU_LAYERS != 0 else "CPU_ONLY",
            "gpu_layers": MAX_GPU_LAYERS,
            "context_size": CONTEXT_SIZE,
            "n_batch": N_BATCH,
            "n_threads": N_THREADS,
            "default_max_tokens": MAX_TOKENS_DEFAULT,
            "default_temperature": TEMPERATURE_DEFAULT,
            "gpu_optimized": MAX_GPU_LAYERS != 0,
            "cuda_support": True,
            "gemma_loaded": gemma_loaded,
            "llama_loaded": llama_loaded
        }
    )

@app.post("/chat", response_model=ChatResponse, tags=["🤖 LLM Info"])
async def chat(
    request: ChatRequest,
    llm: Llama = Depends(lambda: get_llm("gemma"))
):
    """
    AI 채팅 API - 완전한 응답을 한 번에 반환합니다.
    
    사용자의 메시지를 받아 AI의 완전한 응답을 생성하여 반환합니다.
    Gemma-3-1B 모델을 사용한 한국어 대화가 가능합니다.
    
    **사용 예시:**
    ```json
    {
        "message": "안녕하세요! 파이썬에서 리스트와 튜플의 차이점을 설명해주세요.",
        "max_tokens": 512,
        "temperature": 0.7
    }
    ```
    """
    try:
        # 시작 시간 기록
        start_time = time.time()
        
        # 채팅 형식에 맞게 메시지 포맷팅
        messages = [
            {"role": "user", "content": request.message}
        ]
        
        # 프롬프트 준비 완료 시간
        prompt_ready_time = time.time()
        prompt_prep_duration = prompt_ready_time - start_time
        
        logger.info(f"📝 [Gemma] 채팅 요청: '{request.message[:50]}...' (max_tokens={request.max_tokens}, temp={request.temperature}) (프롬프트 준비: {prompt_prep_duration:.3f}초)")
        
        # LLM 추론 시작 시간
        inference_start_time = time.time()
        
        # 모델에서 응답 생성
        output = llm.create_chat_completion(
            messages=messages,
            max_tokens=request.max_tokens,
            temperature=request.temperature,
            stream=False
        )
        
        # LLM 추론 완료 시간
        inference_end_time = time.time()
        inference_duration = inference_end_time - inference_start_time
        
        response_text = output["choices"][0]["message"]["content"]
        tokens_used = output["usage"]["total_tokens"]
        
        # 전체 처리 완료 시간
        end_time = time.time()
        total_duration = end_time - start_time
        
        # 성능 통계 계산
        tokens_per_second = tokens_used / inference_duration if inference_duration > 0 else 0
        
        logger.info(f"✅ [Gemma] 채팅 응답 생성 완료")
        logger.info(f"   📊 성능 통계:")
        logger.info(f"   ├─ 총 처리 시간: {total_duration:.3f}초")
        logger.info(f"   ├─ LLM 추론 시간: {inference_duration:.3f}초")
        logger.info(f"   ├─ 생성 토큰 수: {tokens_used}개")
        logger.info(f"   └─ 토큰/초: {tokens_per_second:.1f} tokens/sec")
        
        return ChatResponse(
            response=response_text,
            tokens_used=tokens_used,
            model_info={
                "model_name": GEMMA_MODEL_FILENAME,
                "temperature": request.temperature,
                "max_tokens": request.max_tokens
            }
        )
        
    except Exception as e:
        error_msg = f"채팅 처리 중 오류: {str(e)}"
        logger.error(error_msg)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=error_msg
        )

async def generate_chat_stream(
    message: str,
    max_tokens: int,
    temperature: float,
    llm: Llama
) -> Generator[str, None, None]:
    """
    채팅 응답을 스트리밍하는 비동기 제너레이터
    
    Args:
        message: 사용자 메시지
        max_tokens: 최대 토큰 수
        temperature: 생성 온도
        llm: LLM 모델 인스턴스
        
    Yields:
        str: SSE 형식의 스트리밍 데이터
    """
    try:
        messages = [
            {"role": "user", "content": message}
        ]
        
        logger.info(f"🌊 스트리밍 시작: '{message[:50]}...'")
        
        # 스트리밍 모드로 응답 생성
        stream = llm.create_chat_completion(
            messages=messages,
            max_tokens=max_tokens,
            temperature=temperature,
            stream=True
        )
        
        token_count = 0
        for chunk in stream:
            delta = chunk["choices"][0]["delta"]
            if "content" in delta and delta["content"]:
                content = delta["content"]
                token_count += 1
                
                # SSE 형식으로 데이터 전송
                yield f"data: {json.dumps({'content': content, 'type': 'token', 'token_count': token_count})}\n\n"
        
        # 스트림 종료 신호
        logger.info(f"✅ 스트리밍 완료: {token_count} 토큰 생성")
        yield f"data: {json.dumps({'type': 'done', 'total_tokens': token_count})}\n\n"
        
    except Exception as e:
        error_msg = f"스트리밍 중 오류: {str(e)}"
        logger.error(error_msg)
        yield f"data: {json.dumps({'error': error_msg, 'type': 'error'})}\n\n"

@app.post("/chat/stream", tags=["🤖 LLM Info"])
async def chat_stream(
    request: ChatRequest,
    llm: Llama = Depends(lambda: get_llm("gemma"))
):
    """
    AI 스트리밍 채팅 API - 실시간으로 응답을 스트리밍합니다.
    
    Server-Sent Events(SSE)를 사용하여 AI 응답을 실시간으로 스트리밍합니다.
    Gemma-3-1B 모델이 토큰을 생성하는 즉시 클라이언트로 전송되어 타이핑 효과를 제공합니다.
    
    ## 응답 형식
    - `type: 'token'`: 생성된 토큰 내용과 현재 토큰 카운트
    - `type: 'done'`: 스트림 완료 신호와 총 토큰 수
    - `type: 'error'`: 오류 발생 시
    
    ## 클라이언트 사용 예시 (JavaScript)
    ```javascript
    const eventSource = new EventSource('/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            message: "안녕하세요!",
            max_tokens: 512,
            temperature: 0.7
        })
    });
    
    eventSource.onmessage = function(event) {
        const data = JSON.parse(event.data);
        if (data.type === 'token') {
            console.log(data.content);
        } else if (data.type === 'done') {
            console.log('스트림 완료, 총 토큰:', data.total_tokens);
            eventSource.close();
        }
    };
    ```
    """
    return StreamingResponse(
        generate_chat_stream(
            request.message,
            request.max_tokens,
            request.temperature,
            llm
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "Access-Control-Allow-Origin": "*",
        }
    )

@app.post("/drug-warning", response_model=WarningResponse, tags=["📊 LLM Drug Analysis"])
async def get_drug_warning(
    request: DrugAnalysisRequest,
    llm: Llama = Depends(lambda: get_llm("gemma"))
):
    """
    탐지된 약물 데이터를 기반으로 통합된 복약 주의사항을 생성합니다.
    
    **사용 예시:**
    ```json
    {
        "drug_data": [
            {
                "id": "202106092",
                "score": 0.8716,
                "품목명": "타이레놀정",
                "상세내용": "아세트아미노펜",
                "용량": "500밀리그람",
                "원본품목명": "타이레놀정500밀리그람(아세트아미노펜)",
                "업소명": "한국존슨앤드존슨판매(유)",
                "성상": "흰색의장방형필름코팅정제",
                "의약품제형": "장방형"
            }
        ]
    }
    ```
    """
    try:
        # 시작 시간 기록
        start_time = time.time()
        
        drug_data_json = json.dumps(request.drug_data, ensure_ascii=False, indent=2)

        # 강력한 페르소나와 명확한 지시사항을 담은 새로운 프롬프트
        prompt = f"""
[역할]
당신은 대한민국 약사법을 준수하는 AI 약학 정보 어시스턴트입니다. 당신의 임무는 여러 약물 목록을 보고, 함께 복용할 경우 발생할 수 있는 잠재적 위험과 주의사항을 명확하고 이해하기 쉽게 요약하는 것입니다.

[지시사항]
1. 아래 '약물 데이터'에서 각 약물의 '품목명'과 '상세내용'(주성분)을 정확히 파악하세요.
2. 파악된 주성분들의 공통 부작용과 상호작용을 종합적으로 분석하세요.
3. 분석 결과를 바탕으로 3-4문장으로 구성된 간결한 주의사항을 작성하세요.
4. 구체적이고 실용적인 조언을 포함하되, 마크다운이나 목록 형식은 사용하지 마세요.
5. 절대로 약물명을 나열하거나 개별 약물별로 설명하지 마세요. 통합된 주의사항만 제공하세요.
6. 마지막 문장은 "복용 전 반드시 의사 또는 약사와 상담하시기 바랍니다"로 마무리하세요.

[약물 데이터]
{drug_data_json}

[답변]
"""
        messages = [{"role": "user", "content": prompt}]
        
        # 프롬프트 준비 완료 시간
        prompt_ready_time = time.time()
        prompt_prep_duration = prompt_ready_time - start_time
        
        logger.info(f"💊 [Gemma] 통합 주의사항 생성 요청: {len(request.drug_data)}개 약물 (프롬프트 준비: {prompt_prep_duration:.3f}초)")

        # LLM 추론 시작 시간
        inference_start_time = time.time()
        
        output = llm.create_chat_completion(
            messages=messages,
            max_tokens=512,  # 주의사항 문단 생성에는 512 토큰으로도 충분
            temperature=0.5, # 문장 생성을 위해 약간의 창의성을 허용
            stream=False
        )

        # LLM 추론 완료 시간
        inference_end_time = time.time()
        inference_duration = inference_end_time - inference_start_time

        # 모델의 응답 전체가 '주의사항'이므로 바로 사용
        warning_text = output["choices"][0]["message"]["content"].strip()
        tokens_used = output["usage"]["total_tokens"]

        # 전체 처리 완료 시간
        end_time = time.time()
        total_duration = end_time - start_time
        
        # 성능 통계 계산
        tokens_per_second = tokens_used / inference_duration if inference_duration > 0 else 0

        logger.info(f"✅ [Gemma] 통합 주의사항 생성 완료")
        logger.info(f"   📊 성능 통계:")
        logger.info(f"   ├─ 총 처리 시간: {total_duration:.3f}초")
        logger.info(f"   ├─ LLM 추론 시간: {inference_duration:.3f}초")
        logger.info(f"   ├─ 생성 토큰 수: {tokens_used}개")
        logger.info(f"   └─ 토큰/초: {tokens_per_second:.1f} tokens/sec")
        
        return WarningResponse(
            warning=warning_text,
            tokens_used=tokens_used
        )
        
    except Exception as e:
        error_msg = f"주의사항 생성 중 오류: {str(e)}"
        logger.error(error_msg)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=error_msg
        )

@app.post("/drug-warning-llama", response_model=WarningResponse, tags=["📊 LLM Drug Analysis"])
async def get_drug_warning_llama(
    request: DrugAnalysisRequest,
    llm: Llama = Depends(lambda: get_llm("llama"))
):
    """
    탐지된 약물 데이터를 기반으로 통합된 복약 주의사항을 생성합니다. (Llama-3.2 Korean Bllossom 모델 사용)
    
    **사용 예시:**
    ```json
    {
        "drug_data": [
            {
                "id": "202106092",
                "score": 0.8716,
                "품목명": "타이레놀정",
                "상세내용": "아세트아미노펜",
                "용량": "500밀리그람",
                "원본품목명": "타이레놀정500밀리그람(아세트아미노펜)",
                "업소명": "한국존슨앤드존슨판매(유)",
                "성상": "흰색의장방형필름코팅정제",
                "의약품제형": "장방형"
            }
        ]
    }
    ```
    """
    try:
        # 시작 시간 기록
        start_time = time.time()
        
        drug_data_json = json.dumps(request.drug_data, ensure_ascii=False, indent=2)

        # Llama 모델에 최적화된 프롬프트 (한국어 특화)
        prompt = f"""
[역할]
당신은 대한민국의 전문 약사입니다. 환자가 여러 약물을 복용할 때 발생할 수 있는 위험을 분석하고, 안전한 복약을 위한 주의사항을 제공하는 것이 당신의 임무입니다.

[지시사항]
1. 아래 약물 데이터에서 각 약물의 품목명과 주성분(상세내용)을 파악하세요.
2. 이 약물들을 함께 복용할 때 발생할 수 있는 부작용, 상호작용, 주의사항을 종합적으로 분석하세요.
3. 환자가 이해하기 쉽도록 3-4문장으로 간결하고 실용적인 주의사항을 작성하세요.
4. 약물명을 나열하지 말고, 통합된 주의사항만 제공하세요.
5. 마지막에 "복용 전 반드시 의사 또는 약사와 상담하시기 바랍니다"를 추가하세요.

[약물 데이터]
{drug_data_json}

[주의사항]
"""
        messages = [{"role": "user", "content": prompt}]
        
        # 프롬프트 준비 완료 시간
        prompt_ready_time = time.time()
        prompt_prep_duration = prompt_ready_time - start_time
        
        logger.info(f"💊 [Llama] 통합 주의사항 생성 요청: {len(request.drug_data)}개 약물 (프롬프트 준비: {prompt_prep_duration:.3f}초)")

        # LLM 추론 시작 시간
        inference_start_time = time.time()

        output = llm.create_chat_completion(
            messages=messages,
            max_tokens=512,
            temperature=0.4,  # Llama 모델에 적합한 온도
            stream=False
        )

        # LLM 추론 완료 시간
        inference_end_time = time.time()
        inference_duration = inference_end_time - inference_start_time

        warning_text = output["choices"][0]["message"]["content"].strip()
        tokens_used = output["usage"]["total_tokens"]

        # 전체 처리 완료 시간
        end_time = time.time()
        total_duration = end_time - start_time
        
        # 성능 통계 계산
        tokens_per_second = tokens_used / inference_duration if inference_duration > 0 else 0

        logger.info(f"✅ [Llama] 통합 주의사항 생성 완료")
        logger.info(f"   📊 성능 통계:")
        logger.info(f"   ├─ 총 처리 시간: {total_duration:.3f}초")
        logger.info(f"   ├─ LLM 추론 시간: {inference_duration:.3f}초")
        logger.info(f"   ├─ 생성 토큰 수: {tokens_used}개")
        logger.info(f"   └─ 토큰/초: {tokens_per_second:.1f} tokens/sec")
        
        return WarningResponse(
            warning=warning_text,
            tokens_used=tokens_used
        )
        
    except Exception as e:
        error_msg = f"Llama 모델 주의사항 생성 중 오류: {str(e)}"
        logger.error(error_msg)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=error_msg
        )

if __name__ == "__main__":
    uvicorn.run(
        "fastapi_app:app",
        host="0.0.0.0",
        port=9090,
        reload=False,  # 파일 변경 감지 비활성화로 로그 정리
        log_level="info"
    )