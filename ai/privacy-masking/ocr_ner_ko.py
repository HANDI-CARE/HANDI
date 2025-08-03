import os
import requests
import base64
import json
import uuid
import datetime
import hashlib
import hmac
import time
from urllib.parse import quote, unquote
from cryptography.fernet import Fernet
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from PIL import Image, ImageDraw
import io
from minio import Minio
from minio.error import S3Error
try:
    from google.cloud import vision
    GOOGLE_VISION_AVAILABLE = True
except ImportError:
    GOOGLE_VISION_AVAILABLE = False
    
try:
    import pytesseract
    from PIL import Image
    TESSERACT_AVAILABLE = True
except ImportError:
    TESSERACT_AVAILABLE = False
from tempfile import NamedTemporaryFile

try:
    from gliner import GLiNER
    GLINER_AVAILABLE = True
except ImportError:
    GLINER_AVAILABLE = False
    print("❌ GLiNER 라이브러리가 설치되지 않았습니다. 설치하려면: pip install gliner")

# 1. 환경변수 로딩 (.env에서)
load_dotenv()
# Google Vision API 키 설정
GOOGLE_VISION_API_KEY = os.getenv("GOOGLE_VISION_API_KEY")

# 암호화 키 설정 (환경변수에서 로드하거나 기본값 생성)
ENCRYPTION_KEY = os.getenv("ENCRYPTION_KEY")
if not ENCRYPTION_KEY:
    # 운영환경에서는 반드시 환경변수로 설정해야 함
    ENCRYPTION_KEY = Fernet.generate_key()
    print("⚠️  ENCRYPTION_KEY가 설정되지 않아 임시 키를 생성했습니다. 운영환경에서는 반드시 환경변수로 설정하세요.")
else:
    ENCRYPTION_KEY = ENCRYPTION_KEY.encode() if isinstance(ENCRYPTION_KEY, str) else ENCRYPTION_KEY

cipher_suite = Fernet(ENCRYPTION_KEY)

# 2. MinIO 클라이언트 설정
minio_client = Minio(
    "localhost:9000",
    access_key="minioadmin",
    secret_key="minioadmin",
    secure=False
)

# 3. Pydantic 모델 정의
class MaskingRequest(BaseModel):
    file_url: str  # 암호화된 토큰 또는 일반 URL (하위 호환성)
    word_boxes: list

# 4. FastAPI 앱 생성
app = FastAPI(title="OCR + NER (Ko) API")

# (선택) CORS 허용 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 5. 암호화/복호화 헬퍼 함수들
def encrypt_file_url(file_url: str, expiry_hours: int = 24) -> str:
    """
    파일 URL을 암호화하고 만료시간을 추가하여 안전한 토큰 생성
    """
    try:
        # 만료시간 계산 (현재시간 + expiry_hours)
        expiry_timestamp = int(time.time()) + (expiry_hours * 3600)
        
        # 페이로드 생성 (URL + 만료시간)
        payload = {
            "url": file_url,
            "expires": expiry_timestamp
        }
        
        # JSON으로 직렬화 후 암호화
        payload_json = json.dumps(payload)
        encrypted_data = cipher_suite.encrypt(payload_json.encode())
        
        # Base64 인코딩하여 URL 안전하게 만들기
        encrypted_token = base64.urlsafe_b64encode(encrypted_data).decode()
        
        return encrypted_token
        
    except Exception as e:
        raise Exception(f"URL 암호화 실패: {str(e)}")

def decrypt_file_url(encrypted_token: str) -> str:
    """
    암호화된 토큰을 복호화하여 원본 파일 URL 반환
    만료시간 검증 포함
    """
    try:
        # Base64 디코딩
        encrypted_data = base64.urlsafe_b64decode(encrypted_token.encode())
        
        # 복호화
        decrypted_data = cipher_suite.decrypt(encrypted_data)
        
        # JSON 파싱
        payload = json.loads(decrypted_data.decode())
        
        # 만료시간 검증
        current_timestamp = int(time.time())
        if current_timestamp > payload["expires"]:
            raise Exception("토큰이 만료되었습니다")
        
        return payload["url"]
        
    except Exception as e:
        raise Exception(f"URL 복호화 실패: {str(e)}")

def generate_encrypted_file_url(bucket_name: str, object_name: str, expiry_hours: int = 24) -> str:
    """
    MinIO 파일 URL을 생성하고 암호화된 토큰으로 변환
    """
    try:
        # 원본 MinIO URL 생성
        original_url = f"http://localhost:9000/{bucket_name}/{object_name}"
        
        # URL 암호화
        encrypted_token = encrypt_file_url(original_url, expiry_hours)
        
        return encrypted_token
        
    except Exception as e:
        raise Exception(f"암호화된 URL 생성 실패: {str(e)}")

# 6. MinIO 헬퍼 함수들
def upload_image_to_tmp_bucket(image_data: bytes, filename: str = None) -> str:
    """이미지를 tmp-document 버킷에 업로드하고 암호화된 URL 반환"""
    try:
        if filename is None:
            filename = f"{uuid.uuid4()}.jpg"
        
        # 이미지 데이터를 BytesIO로 변환
        image_stream = io.BytesIO(image_data)
        image_size = len(image_data)
        
        # tmp-document 버킷에 업로드
        minio_client.put_object(
            "tmp-document",
            filename,
            image_stream,
            image_size,
            content_type="image/jpeg"
        )
        
        # 암호화된 URL 생성 (24시간 만료)
        encrypted_url = generate_encrypted_file_url("tmp-document", filename, 24)
        return encrypted_url
        
    except S3Error as e:
        raise Exception(f"MinIO 임시 업로드 실패: {str(e)}")

def upload_image_to_masked_bucket(image_data: bytes, filename: str = None) -> str:
    """이미지를 masked-document 버킷에 업로드하고 URL 반환"""
    try:
        if filename is None:
            filename = f"masked_{uuid.uuid4()}.jpg"
        
        # 이미지 데이터를 BytesIO로 변환
        image_stream = io.BytesIO(image_data)
        image_size = len(image_data)
        
        # masked-document 버킷에 업로드
        minio_client.put_object(
            "masked-document",
            filename,
            image_stream,
            image_size,
            content_type="image/jpeg"
        )
        
        # URL 생성
        file_url = f"http://localhost:9000/masked-document/{filename}"
        return file_url
        
    except S3Error as e:
        raise Exception(f"MinIO 마스킹 업로드 실패: {str(e)}")

def download_image_from_minio(file_url_or_token: str) -> bytes:
    """MinIO URL 또는 암호화된 토큰에서 이미지 다운로드"""
    try:
        # 암호화된 토큰인지 일반 URL인지 판단
        if file_url_or_token.startswith("http"):
            # 일반 URL인 경우 (기존 호환성)
            file_url = file_url_or_token
        else:
            # 암호화된 토큰인 경우 복호화
            file_url = decrypt_file_url(file_url_or_token)
        
        # URL에서 버킷과 객체 이름 추출
        if "/tmp-document/" in file_url:
            bucket_name = "tmp-document"
            object_name = file_url.split("/tmp-document/")[-1]
        elif "/masked-document/" in file_url:
            bucket_name = "masked-document"
            object_name = file_url.split("/masked-document/")[-1]
        else:
            # 기존 호환성을 위해 fastapi 버킷도 지원
            bucket_name = "fastapi"
            object_name = file_url.split("/fastapi/")[-1]
        
        # MinIO에서 객체 다운로드
        response = minio_client.get_object(bucket_name, object_name)
        image_data = response.read()
        response.close()
        response.release_conn()
        
        return image_data
        
    except S3Error as e:
        raise Exception(f"MinIO 다운로드 실패: {str(e)}")

def delete_image_from_tmp_bucket(file_url_or_token: str):
    """tmp-document 버킷에서 이미지 삭제"""
    try:
        # 암호화된 토큰인지 일반 URL인지 판단
        if file_url_or_token.startswith("http"):
            # 일반 URL인 경우 (기존 호환성)
            file_url = file_url_or_token
        else:
            # 암호화된 토큰인 경우 복호화
            file_url = decrypt_file_url(file_url_or_token)
        
        # URL에서 객체 이름 추출
        object_name = file_url.split("/tmp-document/")[-1]
        
        # tmp-document 버킷에서 객체 삭제
        minio_client.remove_object("tmp-document", object_name)
        
    except S3Error as e:
        print(f"MinIO 임시 파일 삭제 실패: {str(e)}")  # 로그만 남기고 에러는 무시
    except Exception as e:
        print(f"토큰 복호화 또는 파일 삭제 실패: {str(e)}")  # 로그만 남기고 에러는 무시

# GLiNER-ko 엔티티 라벨 한국어 매핑
GLINER_LABEL_MAPPING = {
    "PERSON": "인명", 
    "LOCATION": "지명", 
    "ORGANIZATION": "기관명",
    "DATE": "날짜", 
    "TIME": "시간", 
    "QUANTITY": "수량",
    "ARTIFACTS": "유물/제품", 
    "ANIMAL": "동물", 
    "CIVILIZATION": "문명/직업",
    "EVENT": "사건", 
    "STUDY_FIELD": "학문분야", 
    "MATERIAL": "재료",
    "PLANT": "식물", 
    "TERM": "용어", 
    "THEORY": "이론"
}

# 4. GLiNER-ko 모델 로딩
if not GLINER_AVAILABLE:
    raise ImportError("GLiNER 라이브러리가 필요합니다. 설치하려면: pip install gliner")

print("✅ GLiNER-ko 모델 로딩 중...")
try:
    gliner_model = GLiNER.from_pretrained("./gliner_ko")
    print("✅ GLiNER-ko 모델 로드 완료")
except Exception as e:
    raise Exception(f"GLiNER-ko 모델 로드 실패: {e}")

# 5. OCR 함수
def extract_text_from_image(image_path: str) -> tuple[str, list]:
    """이미지에서 텍스트와 바운딩박스를 추출하는 함수"""
    try:
        with open(image_path, "rb") as img_file:
            image_content = img_file.read()
        return perform_ocr_with_google_vision(image_content)
    except Exception as e:
        print(f"OCR 에러: {e}")
        return "", []

def perform_ocr_with_google_vision(image_content: bytes) -> tuple[str, list]:
    """Google Vision API를 사용하여 이미지에서 텍스트를 추출"""
    if not GOOGLE_VISION_API_KEY:
        raise Exception("Google Vision API 키가 설정되지 않았습니다")
    
    try:
        # Google Vision API 키가 파일 경로인지 확인
        if GOOGLE_VISION_API_KEY.endswith('.json'):
            # 서비스 계정 JSON 파일 사용
            os.environ['GOOGLE_APPLICATION_CREDENTIALS'] = GOOGLE_VISION_API_KEY
            client = vision.ImageAnnotatorClient()
        else:
            # API 키를 사용한 REST API 호출
            
            # 이미지를 base64로 인코딩
            image_base64 = base64.b64encode(image_content).decode('utf-8')
            
            # Google Vision API REST 엔드포인트 호출
            url = f"https://vision.googleapis.com/v1/images:annotate?key={GOOGLE_VISION_API_KEY}"
            
            payload = {
                "requests": [
                    {
                        "image": {"content": image_base64},
                        "features": [{"type": "TEXT_DETECTION"}]
                    }
                ]
            }
            
            response = requests.post(url, json=payload)
            
            if response.status_code != 200:
                raise Exception(f"Google Vision API 오류: {response.status_code} - {response.text}")
            
            result = response.json()
            
            # 응답에서 텍스트와 바운딩박스 추출
            if 'responses' in result and len(result['responses']) > 0:
                response_data = result['responses'][0]
                if 'textAnnotations' in response_data and response_data['textAnnotations']:
                    full_text = response_data['textAnnotations'][0]['description']
                    
                    # 개별 단어의 바운딩박스 정보 추출 (첫 번째는 전체 텍스트이므로 제외)
                    word_annotations = []
                    for annotation in response_data['textAnnotations'][1:]:
                        if 'boundingPoly' in annotation and 'vertices' in annotation['boundingPoly']:
                            vertices = annotation['boundingPoly']['vertices']
                            word_info = {
                                'text': annotation['description'],
                                'bounding_box': {
                                    'x1': vertices[0].get('x', 0),
                                    'y1': vertices[0].get('y', 0),
                                    'x2': vertices[2].get('x', 0),
                                    'y2': vertices[2].get('y', 0)
                                }
                            }
                            word_annotations.append(word_info)
                    
                    return full_text, word_annotations
            
            return "", []
            
        # 서비스 계정 방식인 경우
        image = vision.Image(content=image_content)
        response = client.text_detection(image=image)
        
        if response.error.message:
            raise Exception(f'Google Vision API 오류: {response.error.message}')
        
        if response.text_annotations:
            full_text = response.text_annotations[0].description
            
            # 개별 단어의 바운딩박스 정보 추출
            word_annotations = []
            for annotation in response.text_annotations[1:]:
                vertices = annotation.bounding_poly.vertices
                word_info = {
                    'text': annotation.description,
                    'bounding_box': {
                        'x1': vertices[0].x,
                        'y1': vertices[0].y,
                        'x2': vertices[2].x,
                        'y2': vertices[2].y
                    }
                }
                word_annotations.append(word_info)
            
            return full_text, word_annotations
        else:
            return "", []
            
    except Exception as e:
        raise Exception(f"OCR 처리 중 오류 발생: {str(e)}")

# 6. API 엔드포인트



# 헬퍼 함수들 추가
def _is_valid_bbox(bbox):
    """바운딩박스가 유효한지 검증"""
    if not bbox or not isinstance(bbox, dict):
        return False
    
    required_keys = ['x1', 'y1', 'x2', 'y2']
    if not all(key in bbox for key in required_keys):
        return False
    
    try:
        x1, y1, x2, y2 = bbox['x1'], bbox['y1'], bbox['x2'], bbox['y2']
        width = x2 - x1
        height = y2 - y1
        
        # 유효한 크기인지 확인 (너무 작거나 너무 큰 영역 제외)
        return (width > 0 and height > 0 and 
                width < 3000 and height < 3000 and
                width * height < 500000)  # 최대 면적 제한
    except (TypeError, ValueError):
        return False

def _merge_bounding_boxes(boxes):
    """여러 바운딩박스를 하나로 병합"""
    if not boxes:
        return None
    
    valid_boxes = [box for box in boxes if _is_valid_bbox(box)]
    if not valid_boxes:
        return None
    
    x1_min = min(box['x1'] for box in valid_boxes)
    y1_min = min(box['y1'] for box in valid_boxes)
    x2_max = max(box['x2'] for box in valid_boxes)
    y2_max = max(box['y2'] for box in valid_boxes)
    
    merged = {
        'x1': x1_min,
        'y1': y1_min,
        'x2': x2_max,
        'y2': y2_max
    }
    
    # 병합된 박스도 유효성 검증
    return merged if _is_valid_bbox(merged) else None

# 클래스 메서드로 헬퍼 함수 추가
app._is_valid_bbox = _is_valid_bbox
app._merge_bounding_boxes = _merge_bounding_boxes

# 나예 엔티티 매칭 헬퍼 함수
def match_word_to_entity(word_text, entities):
    """
    word_box의 텍스트가 엔티티에 속하는지 확인
    공백 제거 후 비교
    """
    word_clean = word_text.replace(" ", "").strip()
    
    # 1글자 문자열 필터링 (숫자는 예외)
    if len(word_clean) == 1 and not word_clean.isdigit():
        return None
    
    # 마스킹 대상 엔티티만 필터링
    target_entities = ['PERSON', 'LOCATION', 'ARTIFACTS', 'QUANTITY']
    
    for entity in entities:
        # 대상 엔티티가 아니면 건너뛰기
        if entity["label"] not in target_entities:
            continue
            
        entity_clean = entity["text"].replace(" ", "").strip()
        
        # 정확히 일치하거나 엔티티에 포함되는 경우
        if word_clean == entity_clean or word_clean in entity_clean:
            return {
                "word": entity["text"],
                "entity": entity["label"],
                "entity_type": entity["label"],
                "entity_type_ko": GLINER_LABEL_MAPPING.get(entity["label"], entity["label"]),
                "score": float(round(entity["score"], 3))
            }
    
    return None

def should_exclude_text(text):
    """
    특수기호 제외 여부 판단
    """
    # 공백 제거 후 확인
    clean_text = text.strip()
    
    # 제외할 특수기호 목록 (- 제외)
    exclude_symbols = {'(', ')', '}', '{', '[', ']', '□', '④', '③', '②', '①', '.', '+'}
    
    # 텍스트가 제외할 특수기호로만 구성되어 있는지 확인
    if len(clean_text) == 1 and clean_text in exclude_symbols:
        return True
    
    # 여러 글자이지만 모두 제외할 특수기호인지 확인
    if all(char in exclude_symbols for char in clean_text):
        return True
        
    return False

@app.post("/api/v1/document/detect-all-from-image")
async def new_extract_all(file: UploadFile = File(...)):
    """
    새로운 바운딩박스 계산 방식
    전체 word_boxes를 반환하되, entity에 속하는 데이터는 entity 속성 추가
    이미지를 MinIO에 임시 저장하고 암호화된 file_url 토큰 반환 (24시간 유효)
    """
    try:
        # 파일 데이터 읽기
        file_data = await file.read()
        
        # 임시 파일로 저장
        with NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp.write(file_data)
            tmp_path = tmp.name

        # OCR 수행 (텍스트와 바운딩박스 정보 추출)
        raw_text, word_boxes = extract_text_from_image(tmp_path)
        if not raw_text:
            return JSONResponse(status_code=400, content={"error": "텍스트를 추출할 수 없습니다."})

        # GLiNER-ko를 사용한 NER 수행
        labels = ["PERSON", "LOCATION", "ORGANIZATION", "DATE", "TIME", "QUANTITY", 
                 "ARTIFACTS", "ANIMAL", "CIVILIZATION", "EVENT", "STUDY_FIELD", 
                 "MATERIAL", "PLANT", "TERM", "THEORY"]
        
        entities = gliner_model.predict_entities(raw_text, labels)
        
        # 전체 word_boxes 처리 (특수기호 필터링)
        enriched_word_boxes = []
        
        for word_box in word_boxes:
            word_text = word_box['text']
            
            # 특수기호 제외 처리
            if should_exclude_text(word_text):
                continue
            
            # 해당 word가 엔티티에 속하는지 확인
            entity_match = match_word_to_entity(word_text, entities)
            
            if entity_match:
                # entity에 속하는 경우 entity 정보 추가
                enriched_word_boxes.append({
                    "text": word_text,
                    "bounding_box": word_box['bounding_box'],
                    "detected_entity": {
                        "word": entity_match["word"],
                        "entity": entity_match["entity"],
                        "entity_type": entity_match["entity_type"],
                        "entity_type_ko": entity_match["entity_type_ko"],
                        "score": entity_match["score"]
                    }
                })
            else:
                # entity에 속하지 않는 경우 기본 형태
                enriched_word_boxes.append({
                    "text": word_text,
                    "bounding_box": word_box['bounding_box']
                })
        
        # 이미지를 tmp-document 버킷에 업로드하고 암호화된 토큰 생성
        encrypted_file_token = upload_image_to_tmp_bucket(file_data)
        
        return {
            "file_url": encrypted_file_token,
            "word_boxes": enriched_word_boxes
        }

    except Exception as e:
        return JSONResponse(status_code=500, content={"error": f"처리 중 오류 발생: {str(e)}"})
    finally:
        # 임시 파일 정리
        try:
            if 'tmp_path' in locals() and os.path.exists(tmp_path):
                os.remove(tmp_path)
        except Exception:
            pass

@app.post("/api/v1/document/detect-entities-from-image")
async def new_extract_entities(file: UploadFile = File(...)):
    """
    새로운 바운딩박스 계산 방식
    entity에 속하는 word_boxes 데이터만 반환
    이미지를 MinIO에 임시 저장하고 암호화된 file_url 토큰 반환 (24시간 유효)
    """
    try:
        # 파일 데이터 읽기
        file_data = await file.read()
        
        # 임시 파일로 저장
        with NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp.write(file_data)
            tmp_path = tmp.name

        # OCR 수행 (텍스트와 바운딩박스 정보 추출)
        raw_text, word_boxes = extract_text_from_image(tmp_path)
        if not raw_text:
            return JSONResponse(status_code=400, content={"error": "텍스트를 추출할 수 없습니다."})

        # GLiNER-ko를 사용한 NER 수행
        labels = ["PERSON", "LOCATION", "ORGANIZATION", "DATE", "TIME", "QUANTITY", 
                 "ARTIFACTS", "ANIMAL", "CIVILIZATION", "EVENT", "STUDY_FIELD", 
                 "MATERIAL", "PLANT", "TERM", "THEORY"]
        
        entities = gliner_model.predict_entities(raw_text, labels)
        
        # entity에 속하는 word_boxes만 필터링 (특수기호 제외)
        entity_word_boxes = []
        
        for word_box in word_boxes:
            word_text = word_box['text']
            
            # 특수기호 제외 처리
            if should_exclude_text(word_text):
                continue
            
            # 해당 word가 엔티티에 속하는지 확인
            entity_match = match_word_to_entity(word_text, entities)
            
            if entity_match:
                # entity에 속하는 경우만 추가
                entity_word_boxes.append({
                    "text": word_text,
                    "bounding_box": word_box['bounding_box'],
                    "detected_entity": {
                        "word": entity_match["word"],
                        "entity": entity_match["entity"],
                        "entity_type": entity_match["entity_type"],
                        "entity_type_ko": entity_match["entity_type_ko"],
                        "score": entity_match["score"]
                    }
                })
        
        # 이미지를 tmp-document 버킷에 업로드하고 암호화된 토큰 생성
        encrypted_file_token = upload_image_to_tmp_bucket(file_data)
        
        return {
            "file_url": encrypted_file_token,
            "word_boxes": entity_word_boxes
        }

    except Exception as e:
        return JSONResponse(status_code=500, content={"error": f"처리 중 오류 발생: {str(e)}"})
    finally:
        # 임시 파일 정리
        try:
            if 'tmp_path' in locals() and os.path.exists(tmp_path):
                os.remove(tmp_path)
        except Exception:
            pass

@app.post("/api/v1/document/mask-image")
async def document_masking(request: MaskingRequest):
    """
    JSON 데이터로 이미지 마스킹 처리
    암호화된 file_url 토큰을 복호화하여 이미지를 다운로드하고 마스킹 처리
    마스킹된 이미지는 일반 URL로 반환 (DB 저장용)
    처리 완료 후 입력 임시 이미지 삭제
    """
    try:
        # file_url에서 이미지 다운로드
        image_data = download_image_from_minio(request.file_url)
        image = Image.open(io.BytesIO(image_data))
        
        # RGB 모드로 변환 (RGBA나 다른 모드일 경우)
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # 이미지에 마스킹 적용
        draw = ImageDraw.Draw(image)
        image_width, image_height = image.size
        
        masked_count = 0
        
        # word_boxes에서 마스킹 처리
        for word_box in request.word_boxes:
            if 'bounding_box' in word_box and word_box['bounding_box']:
                bbox = word_box['bounding_box']
                
                # 바운딩박스 좌표 추출 및 정수 변환
                try:
                    x1 = int(bbox.get('x1', 0))
                    y1 = int(bbox.get('y1', 0))
                    x2 = int(bbox.get('x2', 0))
                    y2 = int(bbox.get('y2', 0))
                except (ValueError, TypeError):
                    continue
                
                # 좌표 유효성 검증
                if x1 >= x2 or y1 >= y2:
                    continue
                    
                # 이미지 경계 내에서만 마스킹
                x1 = max(0, min(x1, image_width))
                y1 = max(0, min(y1, image_height))
                x2 = max(0, min(x2, image_width))
                y2 = max(0, min(y2, image_height))
                
                # 여전히 유효한 영역인지 재확인
                if x1 < x2 and y1 < y2:
                    # 검정색 사각형으로 마스킹
                    draw.rectangle([(x1, y1), (x2, y2)], fill='black')
                    masked_count += 1
        
        print(f"마스킹된 영역 수: {masked_count}")
        
        # 마스킹된 이미지를 바이트로 변환
        img_buffer = io.BytesIO()
        image.save(img_buffer, format='JPEG', quality=95)
        img_buffer.seek(0)
        
        # 마스킹된 이미지를 masked-document 버킷에 업로드 (일반 URL 반환)
        masked_image_data = img_buffer.getvalue()
        masked_filename = f"masked_{uuid.uuid4()}.jpg"
        file_url = upload_image_to_masked_bucket(masked_image_data, masked_filename)
        
        # tmp-document 버킷에서 입력 임시 이미지 삭제
        delete_image_from_tmp_bucket(request.file_url)
        
        return {
            "file_url": file_url
        }
        
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": f"이미지 마스킹 중 오류 발생: {str(e)}"})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=9090)
