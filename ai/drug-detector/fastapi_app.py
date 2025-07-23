# fastapi_app.py
from fastapi import FastAPI, HTTPException, UploadFile, File, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import chromadb
from chromadb.utils import embedding_functions
import uvicorn
import os
from dotenv import load_dotenv
from google.cloud import vision
import io
from PIL import Image
import base64

# 환경 변수 로드
print("🔄 환경 변수 로딩 중...")

# 수동으로 .env 파일 로딩 (fallback)
def load_env_manually():
    """수동으로 .env 파일을 로딩합니다."""
    env_path = ".env"
    if os.path.exists(env_path):
        print(f"📄 .env 파일 발견: {os.path.abspath(env_path)}")
        try:
            with open(env_path, 'r', encoding='utf-8') as f:
                lines = f.readlines()
                
            loaded_count = 0
            for line in lines:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    key, value = key.strip(), value.strip()
                    
                    # 시스템 환경 변수에 설정 (기존 값이 없는 경우만)
                    if key not in os.environ:
                        os.environ[key] = value
                        loaded_count += 1
                        
            print(f"✅ 수동으로 {loaded_count}개 환경 변수 로딩 완료")
            return True
        except Exception as e:
            print(f"❌ .env 파일 수동 로딩 실패: {e}")
            return False
    else:
        print("❌ .env 파일을 찾을 수 없습니다")
        return False

# 먼저 python-dotenv 시도
try:
    from dotenv import load_dotenv
    dotenv_result = load_dotenv()
    print(f"python-dotenv 로딩 결과: {dotenv_result}")
    
    # 로딩 확인
    if not os.getenv("CHROMADB_HOST"):
        print("⚠️ python-dotenv가 작동하지 않음. 수동 로딩 시도...")
        load_env_manually()
    else:
        print("✅ python-dotenv 로딩 성공")
        
except ImportError:
    print("⚠️ python-dotenv가 설치되지 않음. 수동 로딩 시도...")
    load_env_manually()
except Exception as e:
    print(f"⚠️ python-dotenv 오류: {e}. 수동 로딩 시도...")
    load_env_manually()

# 기존 drug_ingestor.py와 동일한 설정
CHROMADB_HOST = os.getenv("CHROMADB_HOST", "localhost")
CHROMADB_PORT = int(os.getenv("CHROMADB_PORT", "8000"))
CHROMADB_COLLECTION_NAME = os.getenv("CHROMADB_COLLECTION_NAME", "drug_information")
EMBEDDING_MODEL_NAME = os.getenv("EMBEDDING_MODEL_NAME", "upskyy/bge-m3-korean")

# 설정 정보 출력
print(f"🔧 ChromaDB 설정:")
print(f"  - Host: {CHROMADB_HOST}")
print(f"  - Port: {CHROMADB_PORT}")
print(f"  - Collection: {CHROMADB_COLLECTION_NAME}")
print(f"  - Embedding Model: {EMBEDDING_MODEL_NAME}")

# Google Vision API 설정
GOOGLE_VISION_API_KEY = os.getenv("GOOGLE_VISION_API_KEY")
DRUG_DETECTION_THRESHOLD = float(os.getenv("DRUG_DETECTION_THRESHOLD", 0.7))

# FastAPI 앱 생성
app = FastAPI(
    title="Drug Information API",
    description="약제 정보 검색 API - ChromaDB를 이용한 유사도 기반 검색",
    version="1.0.0"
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


class OCRDrugDetectionResponse(BaseModel):
    ocr_text: str
    detected_words: List[str]
    drug_candidates: List[DrugInfo]
    best_match: Optional[DrugInfo] = None
    detection_summary: str

# 임베딩 함수 (drug_ingestor.py와 동일)
class KoreanEmbeddingFunction(embedding_functions.EmbeddingFunction):
    def __init__(self, model_name: str):
        try:
            from sentence_transformers import SentenceTransformer
            self.model = SentenceTransformer(model_name)
            print(f"임베딩 모델 '{model_name}' 로드 완료.")
        except Exception as e:
            print(f"임베딩 모델 로드 중 오류 발생: {e}")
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
        # API 키를 사용하여 Google Vision API 클라이언트 초기화
        from google.cloud import vision
        from google.oauth2 import service_account
        import json
        import tempfile
        
        # API 키를 사용하는 경우 (임시 서비스 계정 JSON 생성)
        if not GOOGLE_VISION_API_KEY.endswith('.json'):
            # API 키를 환경 변수로 설정
            os.environ['GOOGLE_API_KEY'] = GOOGLE_VISION_API_KEY
            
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
    print(f"🔍 약품 탐지 결과: {len(drug_candidates)}개 약품 후보 발견")
    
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

@app.on_event("startup")
async def startup_event():
    """애플리케이션 시작 시 ChromaDB 연결 초기화"""
    global chroma_client, collection, embedding_function_instance
    
    try:
        print(f"ChromaDB 서버에 연결 중: {CHROMADB_HOST}:{CHROMADB_PORT}")
        chroma_client = chromadb.HttpClient(host=CHROMADB_HOST, port=CHROMADB_PORT)
        print("ChromaDB 클라이언트 연결 성공.")
        
        # 사용 가능한 모든 컬렉션 목록 확인
        try:
            collections = chroma_client.list_collections()
            print(f"사용 가능한 컬렉션: {[col.name for col in collections]}")
        except Exception as list_error:
            print(f"컬렉션 목록 조회 실패: {list_error}")
        
        embedding_function_instance = KoreanEmbeddingFunction(EMBEDDING_MODEL_NAME)
        
        # 컬렉션 연결을 시도하되, 없어도 서버는 시작되도록 함
        try:
            collection = chroma_client.get_collection(
                name=CHROMADB_COLLECTION_NAME,
                embedding_function=embedding_function_instance
            )
            print(f"ChromaDB 컬렉션 '{CHROMADB_COLLECTION_NAME}' 연결 성공. 총 {collection.count()}개 문서 보유.")
        except Exception as collection_error:
            print(f"컬렉션 '{CHROMADB_COLLECTION_NAME}' 연결 실패: {collection_error}")
            print("컬렉션이 없어도 서버는 시작됩니다. API 요청 시 개별적으로 연결을 시도합니다.")
            collection = None
        
        print("🚀 서버가 성공적으로 시작되었습니다!")
        print("🌐 웹 인터페이스: http://localhost:9090")
        print("📖 Swagger UI: http://localhost:9090/docs")
        print("📋 API 문서: http://localhost:9090/redoc")
        
    except Exception as e:
        print(f"ChromaDB 연결 실패: {e}")
        print("ChromaDB가 연결되지 않았지만 서버는 시작됩니다.")
        chroma_client = None
        collection = None

# HTML 페이지 라우터들
@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """메인 페이지 - 이미지 업로드 인터페이스"""
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/result", response_class=HTMLResponse)
async def result_page(request: Request):
    """결과 페이지 - 약품 탐지 결과 표시"""
    return templates.TemplateResponse("result.html", {"request": request})

def get_collection_with_embedding(collection_name: str):
    """컬렉션을 가져오는 헬퍼 함수"""
    global chroma_client, embedding_function_instance
    
    if not chroma_client:
        # ChromaDB 클라이언트 재연결 시도
        try:
            print(f"ChromaDB 클라이언트 재연결 시도: {CHROMADB_HOST}:{CHROMADB_PORT}")
            chroma_client = chromadb.HttpClient(host=CHROMADB_HOST, port=CHROMADB_PORT)
        except Exception as conn_error:
            raise HTTPException(status_code=500, detail=f"ChromaDB 클라이언트 연결 실패: {str(conn_error)}")
    
    if not embedding_function_instance:
        try:
            print(f"임베딩 함수 초기화 중: {EMBEDDING_MODEL_NAME}")
            embedding_function_instance = KoreanEmbeddingFunction(EMBEDDING_MODEL_NAME)
        except Exception as embed_error:
            raise HTTPException(status_code=500, detail=f"임베딩 함수 초기화 실패: {str(embed_error)}")
    
    try:
        # 먼저 컬렉션이 존재하는지 확인
        collections = chroma_client.list_collections()
        available_collections = [col.name for col in collections]
        print(f"사용 가능한 컬렉션: {available_collections}")
        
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
        
        print(f"컬렉션 '{collection_name}' 연결 성공. 문서 수: {retrieved_collection.count()}")
        return retrieved_collection
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"컬렉션 가져오기 실패: {str(e)}")
        raise HTTPException(status_code=500, detail=f"컬렉션 '{collection_name}' 연결 중 오류 발생: {str(e)}")

@app.post("/search", response_model=SearchResponse)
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


@app.get("/healthcheck", response_model=HealthCheckResponse)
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
        
        # 컬렉션 존재 여부 확인
        try:
            collection_list = chroma_client.list_collections()
            collection_exists = any(col.name == CHROMADB_COLLECTION_NAME for col in collection_list)
            
            if collection_exists and collection:
                # 컬렉션 접근 가능 여부 확인
                count = collection.count()
                return HealthCheckResponse(
                    status="healthy",
                    chromadb_connected=True,
                    collection_exists=True,
                    message=f"ChromaDB 정상 작동 중. 컬렉션 '{CHROMADB_COLLECTION_NAME}'에 {count}개 문서 존재"
                )
            else:
                return HealthCheckResponse(
                    status="warning",
                    chromadb_connected=True,
                    collection_exists=False,
                    message=f"ChromaDB 연결됨. 하지만 컬렉션 '{CHROMADB_COLLECTION_NAME}'이 존재하지 않음"
                )
                
        except Exception as collection_error:
            return HealthCheckResponse(
                status="error",
                chromadb_connected=True,
                collection_exists=False,
                message=f"컬렉션 확인 중 오류: {str(collection_error)}"
            )
            
    except Exception as e:
        return HealthCheckResponse(
            status="error",
            chromadb_connected=False,
            collection_exists=False,
            message=f"헬스체크 중 오류 발생: {str(e)}"
        )

@app.get("/count", response_model=CountResponse)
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


@app.post("/detect-drug-from-image", response_model=OCRDrugDetectionResponse)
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

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=9090)