"""
문서 OCR 및 NER 관련 API 엔드포인트들
"""
from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse

from app.schemas.document import (
    DocumentDetectionResponse,
    MaskingRequest,
    MaskingResponse,
    ErrorResponse
)
from app.services.document_service import document_service

router = APIRouter()

@router.post("/detect-all-from-image", response_model=DocumentDetectionResponse)
async def detect_all_from_image(file: UploadFile = File(...)):
    """
    이미지에서 모든 텍스트와 개체명을 탐지하는 API
    
    **기능:**
    - Google Vision API를 이용한 OCR 수행
    - GLiNER-ko 모델을 이용한 한국어 개체명 인식 (NER)
    - 전체 word_boxes 반환하되, entity에 속하는 데이터는 entity 속성 추가
    - 이미지를 MinIO에 임시 저장하고 암호화된 file_url 토큰 반환 (24시간 유효)
    
    **입력:**
    - 이미지 파일 (JPG, PNG 등)
    
    **출력:**
    - file_url: 암호화된 파일 URL 토큰 (24시간 유효)
    - word_boxes: 탐지된 모든 단어 박스 목록
      - text: 인식된 텍스트
      - bounding_box: 바운딩박스 좌표 (x1, y1, x2, y2)
      - detected_entity: 개체명이 탐지된 경우 해당 정보 포함
    
    **개체명 인식 대상:**
    - PERSON (인명)
    - LOCATION (지명)
    - ARTIFACTS (유물/제품)
    - QUANTITY (수량)
    
    **응답 예시:**
    ```json
    {
        "file_url": "gAAAAABhxxx...",
        "word_boxes": [
            {
                "text": "홍길동",
                "bounding_box": {"x1": 100, "y1": 200, "x2": 150, "y2": 230},
                "detected_entity": {
                    "word": "홍길동",
                    "entity": "PERSON",
                    "entity_type": "PERSON",
                    "entity_type_ko": "인명",
                    "score": 0.95
                }
            },
            {
                "text": "안녕하세요",
                "bounding_box": {"x1": 160, "y1": 200, "x2": 220, "y2": 230}
            }
        ]
    }
    ```
    """
    try:
        # 파일 데이터 읽기
        file_data = await file.read()
        
        # 문서 처리 서비스 호출
        encrypted_file_token, word_boxes = document_service.process_document_detection_all(file_data)
        
        return DocumentDetectionResponse(
            file_url=encrypted_file_token,
            word_boxes=word_boxes
        )
        
    except Exception as e:
        return JSONResponse(
            status_code=500, 
            content={"error": f"처리 중 오류 발생: {str(e)}"}
        )

@router.post("/detect-entities-from-image", response_model=DocumentDetectionResponse)
async def detect_entities_from_image(file: UploadFile = File(...)):
    """
    이미지에서 개체명이 포함된 텍스트만 탐지하는 API
    
    **기능:**
    - Google Vision API를 이용한 OCR 수행
    - GLiNER-ko 모델을 이용한 한국어 개체명 인식 (NER)
    - 개체명이 탐지된 word_boxes만 반환
    - 이미지를 MinIO에 임시 저장하고 암호화된 file_url 토큰 반환 (24시간 유효)
    
    **입력:**
    - 이미지 파일 (JPG, PNG 등)
    
    **출력:**
    - file_url: 암호화된 파일 URL 토큰 (24시간 유효)
    - word_boxes: 개체명이 탐지된 단어 박스 목록만
    
    **개체명 인식 대상:**
    - PERSON (인명) - 사람 이름
    - LOCATION (지명) - 장소, 주소
    - ARTIFACTS (유물/제품) - 제품명, 물건
    - QUANTITY (수량) - 숫자, 금액
    
    **응답 예시:**
    ```json
    {
        "file_url": "gAAAAABhxxx...",
        "word_boxes": [
            {
                "text": "홍길동",
                "bounding_box": {"x1": 100, "y1": 200, "x2": 150, "y2": 230},
                "detected_entity": {
                    "word": "홍길동",
                    "entity": "PERSON",
                    "entity_type": "PERSON", 
                    "entity_type_ko": "인명",
                    "score": 0.95
                }
            }
        ]
    }
    ```
    """
    try:
        # 파일 데이터 읽기
        file_data = await file.read()
        
        # 문서 처리 서비스 호출
        encrypted_file_token, entity_word_boxes = document_service.process_document_detection_entities(file_data)
        
        return DocumentDetectionResponse(
            file_url=encrypted_file_token,
            word_boxes=entity_word_boxes
        )
        
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"처리 중 오류 발생: {str(e)}"}
        )

@router.post("/mask-image", response_model=MaskingResponse)
async def mask_image(request: MaskingRequest):
    """
    문서 이미지에서 지정된 텍스트 영역을 마스킹하는 API
    
    **기능:**
    - 암호화된 file_url 토큰을 복호화하여 이미지 다운로드
    - 지정된 바운딩박스 영역을 검정색으로 마스킹
    - 마스킹된 이미지를 masked-document 버킷에 저장
    - 처리 완료 후 입력 임시 이미지 자동 삭제
    - 마스킹된 이미지의 일반 URL 반환 (DB 저장용)
    
    **입력:**
    - file_url: 암호화된 파일 URL 토큰 또는 일반 URL (하위 호환성)
    - word_boxes: 마스킹할 단어 박스 목록
      - text: 마스킹할 텍스트
      - bounding_box: 마스킹할 영역의 좌표
    
    **출력:**
    - file_url: 마스킹된 이미지의 URL (일반 URL, DB 저장 가능)
    
    **요청 예시:**
    ```json
    {
        "file_url": "gAAAAABhxxx...",
        "word_boxes": [
            {
                "text": "홍길동",
                "bounding_box": {"x1": 100, "y1": 200, "x2": 150, "y2": 230}
            },
            {
                "text": "1234567890",
                "bounding_box": {"x1": 200, "y1": 250, "x2": 300, "y2": 280}
            }
        ]
    }
    ```
    
    **응답 예시:**
    ```json
    {
        "file_url": "http://localhost:9000/masked-document/masked_abc123.jpg"
    }
    ```
    
    **사용 시나리오:**
    1. /detect-all-from-image 또는 /detect-entities-from-image로 텍스트 탐지
    2. 클라이언트에서 마스킹할 영역 선택
    3. 이 API로 선택된 영역 마스킹 처리
    4. 마스킹된 이미지 URL을 DB에 저장하거나 사용자에게 제공
    """
    try:
        # 문서 마스킹 서비스 호출
        masked_file_url = document_service.process_document_masking(
            request.file_url, 
            request.word_boxes
        )
        
        return MaskingResponse(file_url=masked_file_url)
        
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"이미지 마스킹 중 오류 발생: {str(e)}"}
        )