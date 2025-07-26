"""
FastAPI 애플리케이션 메인 파일
"""
import os
import logging
import subprocess
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

try:
    # drug-detector/ 디렉토리에서 실행하는 경우
    from app.core.config import PROJECT_NAME, VERSION, DESCRIPTION
    from app.core.middleware import RequestTimingMiddleware
    from app.utils.chromadb_utils import init_chromadb
    from app.utils.llm_utils import init_llm_models, cleanup_llm_models
    from app.api.v1.api import api_router
except ImportError:
    # app/ 디렉토리에서 실행하는 경우
    from core.config import PROJECT_NAME, VERSION, DESCRIPTION
    from core.middleware import RequestTimingMiddleware
    from utils.chromadb_utils import init_chromadb
    from utils.llm_utils import init_llm_models, cleanup_llm_models
    from api.v1.api import api_router

# 로깅 설정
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
logging.getLogger("watchfiles").setLevel(logging.WARNING)
logging.getLogger("uvicorn.access").setLevel(logging.WARNING)

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    FastAPI 애플리케이션의 생명주기를 관리합니다.
    시작 시 모델을 로드하고, 종료 시 리소스를 정리합니다.
    """
    logger.info("=" * 50)
    logger.info("🚀 RAG 통합 서비스 시작 (ChromaDB + LLM)")
    logger.info("=" * 50)
    
    # 1. python-dotenv 환경변수 로딩
    logger.info("🔄 [ python-dotenv ] 환경변수 로딩 중...")
    logger.info("✅ [ python-dotenv ] 환경변수 로딩 완료")
    logger.info("=" * 50)
    
    # 2. ChromaDB 연결
    try:
        from app.core.config import CHROMADB_HOST, CHROMADB_PORT, MAX_GPU_LAYERS
    except ImportError:
        from core.config import CHROMADB_HOST, CHROMADB_PORT, MAX_GPU_LAYERS
    logger.info(f"🔄 [ ChromaDB ] 벡터 DB 연결 중... http://{CHROMADB_HOST}:{CHROMADB_PORT}")
    try:
        if init_chromadb():
            logger.info("✅ [ ChromaDB ] 벡터 DB 연결 성공")
        else:
            logger.error("❌ [ ChromaDB ] 벡터 DB 연결 실패")
            raise Exception("ChromaDB connection failed")
    except Exception as e:
        logger.error(f"❌ [ ChromaDB ] 벡터 DB 연결 중 오류 발생: {e}")
        raise Exception("ChromaDB initialization failed")
    logger.info("=" * 50)
    
    # 3. NVIDIA GPU 환경 확인
    logger.info("🔄 [ NVIDIA ] GPU 설치 환경 확인 중...")
    hardware_mode = "GPU" if MAX_GPU_LAYERS != 0 else "CPU"
    gpu_available = False
    cuda_available = False
    
    if hardware_mode == "GPU":
        # GPU 정보 확인
        try:
            result = subprocess.run(['nvidia-smi', '--query-gpu=name,memory.total', '--format=csv,noheader,nounits'], 
                                  capture_output=True, text=True, timeout=5)
            if result.returncode == 0 and result.stdout.strip():
                gpu_info = result.stdout.strip().split('\n')
                gpu_count = len(gpu_info)
                gpu_name = gpu_info[0].split(', ')[0] if gpu_info else "Unknown GPU"
                logger.info(f"✅ ㄴ GPU {gpu_count}개: {gpu_name.strip()}")
                gpu_available = True
            else:
                logger.error("❌ ㄴ GPU 감지 실패")
                raise Exception("GPU not detected")
        except Exception as e:
            logger.error(f"❌ ㄴ GPU 확인 실패: {e}")
            raise Exception("GPU validation failed")
        
        # CUDA 사용 가능 여부 확인
        try:
            import torch
            cuda_available = torch.cuda.is_available()
            logger.info(f"✅ ㄴ CUDA available: {cuda_available}")
            if not cuda_available:
                logger.error("❌ ㄴ CUDA 사용 불가")
                raise Exception("CUDA not available")
        except Exception as e:
            logger.error(f"❌ ㄴ CUDA 확인 실패: {e}")
            raise Exception("CUDA validation failed")
        
        if gpu_available and cuda_available:
            logger.info("✅ [ NVIDIA ] GPU 모드 활성화 완료")
        else:
            raise Exception("GPU/CUDA validation failed")
    else:
        logger.info("✅ [ NVIDIA ] CPU 모드 활성화 완료")
    
    logger.info("=" * 50)
    
    # 4. LLM 모델들 초기화
    logger.info(f"🔄 모델 로딩 중... ({hardware_mode} 모드)")
    try:
        if init_llm_models():
            logger.info(f"✅ 모델 로딩 완료 ({hardware_mode} 모드)")
        else:
            logger.error("❌ 모델 로딩 실패")
            raise Exception("Model loading failed")
    except Exception as e:
        logger.error(f"❌ 모델 초기화 중 오류 발생: {e}")
        raise Exception("Model initialization failed")
    logger.info("=" * 50)
    
    # 5. 서비스 준비 완료
    logger.info("✅ 통합 서비스 준비 완료 - http://0.0.0.0:9090")
    
    yield
    
    # 정리 작업
    cleanup_llm_models()
    logger.info("🛑 통합 서비스 종료 - 리소스 정리 완료")

# FastAPI 앱 생성
app = FastAPI(
    title=f"🤖 {PROJECT_NAME}",
    description=DESCRIPTION,
    version=VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# 미들웨어 추가
app.add_middleware(RequestTimingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API 라우터 등록
app.include_router(api_router)