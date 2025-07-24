"""
약물 관련 API 엔드포인트들
"""
from fastapi import APIRouter, HTTPException, UploadFile, File
from typing import List

from app.schemas.drug import (
    SearchRequest, SearchResponse, DrugInfo,
    HealthCheckResponse, CountResponse, OCRDrugDetectionResponse
)
from app.utils.chromadb_utils import get_collection_with_embedding, chroma_client, collection
from app.utils.ocr_utils import perform_ocr_with_google_vision, detect_drugs_from_ocr_text
from app.core.config import CHROMADB_COLLECTION_NAME, DRUG_DETECTION_THRESHOLD

router = APIRouter()

@router.post("/search", response_model=SearchResponse)
async def search_drugs_by_name(request: SearchRequest):
    """
    1. 품목명을 기반으로 유사도가 높은 약제 정보 5개를 검색합니다.
    
    - **query**: 검색할 품목명 (예: "타이레놀", "감기약")
    - **limit**: 검색 결과 개수 (기본값: 5, 최대 20)
    
    **검색 방식:**
    - 한국어 임베딩 모델을 사용한 의미적 유사도 검색
    - 코사인 유사도 기반 벡터 검색
    - 유사도 점수와 함께 결과 반환
    """
    try:
        # 검색 결과 개수 제한
        limit = min(request.limit, 20) if request.limit else 5
        
        # ChromaDB 컬렉션 가져오기
        search_collection = get_collection_with_embedding(CHROMADB_COLLECTION_NAME)
        
        # 벡터 검색 수행
        results = search_collection.query(
            query_texts=[request.query],
            n_results=limit,
            include=['documents', 'metadatas', 'distances']
        )
        
        # 검색 결과를 DrugInfo 객체로 변환
        drug_results = []
        if results['ids'] and len(results['ids'][0]) > 0:
            for i in range(len(results['ids'][0])):
                distance = results['distances'][0][i]
                similarity_score = 1 - distance  # 거리를 유사도로 변환
                metadata = results['metadatas'][0][i]
                
                drug_info = DrugInfo(
                    id=results['ids'][0][i],
                    score=round(similarity_score, 4),
                    품목명=metadata.get('품목명', ''),
                    상세내용=metadata.get('상세내용', ''),
                    용량=metadata.get('용량', ''),
                    원본품목명=metadata.get('원본품목명', ''),
                    업소명=metadata.get('업소명', ''),
                    성상=metadata.get('성상', ''),
                    의약품제형=metadata.get('의약품제형', ''),
                    metadata=metadata
                )
                drug_results.append(drug_info)
        
        return SearchResponse(
            query=request.query,
            results=drug_results,
            total_found=len(drug_results)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"검색 중 오류 발생: {str(e)}")

@router.get("/health-chromadb", response_model=HealthCheckResponse)
async def healthcheck():
    """
    3. ChromaDB 헬스체크 API - ChromaDB 연결 상태와 컬렉션 존재 여부를 확인합니다.
    
    **확인 항목:**
    - ChromaDB 서버 연결 상태
    - 지정된 컬렉션 존재 여부
    - 컬렉션 내 문서 개수
    
    **응답 예시:**
    ```json
    {
        "status": "healthy",
        "chromadb_connected": true,
        "collection_exists": true,
        "message": "ChromaDB 정상 작동 중. 컬렉션 'drug_information'에 25518개 문서 존재"
    }
    ```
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
        
        try:
            # 컬렉션 존재 여부 및 문서 개수 확인
            if collection:
                try:
                    count = collection.count()
                    return HealthCheckResponse(
                        status="healthy",
                        chromadb_connected=True,
                        collection_exists=True,
                        message=f"ChromaDB 정상 작동 중. 컬렉션 '{CHROMADB_COLLECTION_NAME}'에 {count}개 문서 존재"
                    )
                except Exception as count_error:
                    return HealthCheckResponse(
                        status="warning", 
                        chromadb_connected=True,
                        collection_exists=True,
                        message=f"ChromaDB 연결됨. 컬렉션 '{CHROMADB_COLLECTION_NAME}' 액세스 중 문제 발생"
                    )
            else:
                # 컬렉션이 로드되지 않은 경우 직접 확인
                collection_list = chroma_client.list_collections()
                collection_names = [col.name for col in collection_list]
                
                if CHROMADB_COLLECTION_NAME in collection_names:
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
            return HealthCheckResponse(
                status="error",
                chromadb_connected=True,
                collection_exists=False,
                message=f"ChromaDB 연결 확인 실패"
            )
    
    except Exception as e:
        return HealthCheckResponse(
            status="error",
            chromadb_connected=False,
            collection_exists=False,
            message=f"ChromaDB 연결 확인 실패"
        )

@router.get("/count", response_model=CountResponse)
async def get_total_count():
    """
    2. ChromaDB 의약품 테이블의 전체 데이터 개수를 반환합니다.
    
    **기능:**
    - 현재 ChromaDB 컬렉션에 저장된 총 문서 수 조회
    - 데이터 적재 상태 확인용
    
    **응답 예시:**
    ```json
    {
        "collection_name": "drug_information",
        "total_count": 25518
    }
    ```
    """
    try:
        # ChromaDB 컬렉션 가져오기
        count_collection = get_collection_with_embedding(CHROMADB_COLLECTION_NAME)
        
        # 총 문서 개수 조회
        total_count = count_collection.count()
        
        return CountResponse(
            collection_name=CHROMADB_COLLECTION_NAME,
            total_count=total_count
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"데이터 개수 조회 중 오류 발생: {str(e)}")

@router.post("/detect-drug-from-image", response_model=OCRDrugDetectionResponse)
async def detect_drug_from_image(file: UploadFile = File(...)):
    """
    4. 이미지 약품 탐지 API - 업로드된 이미지에서 OCR을 통해 약품명을 탐지하고 데이터베이스에서 매칭되는 정보를 검색합니다.
    
    **처리 과정:**
    1. 업로드된 이미지 파일 검증
    2. Google Vision API를 통한 OCR 텍스트 추출
    3. 추출된 텍스트에서 약품명을 탐지하여 ChromaDB에서 검색
    4. 유사도 기반으로 매칭되는 약품 정보 반환
    
    **지원 형식:** JPG, PNG, GIF 등
    **파일 크기 제한:** 최대 10MB
    """
    try:
        # 파일 유효성 검사
        if not file.filename:
            raise HTTPException(status_code=400, detail="파일이 업로드되지 않았습니다")
        
        # 파일 확장자 검사
        allowed_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'}
        file_extension = '.' + file.filename.split('.')[-1].lower()
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"지원되지 않는 파일 형식입니다. 지원 형식: {', '.join(allowed_extensions)}"
            )
        
        # 파일 크기 검사 (10MB 제한)
        file_content = await file.read()
        if len(file_content) > 10 * 1024 * 1024:  # 10MB
            raise HTTPException(status_code=400, detail="파일 크기가 10MB를 초과합니다")
        
        # OCR 수행
        ocr_text = perform_ocr_with_google_vision(file_content)
        
        # ChromaDB 컬렉션 가져오기
        detection_collection = get_collection_with_embedding(CHROMADB_COLLECTION_NAME)
        
        # 약품 탐지 수행
        detection_result = detect_drugs_from_ocr_text(ocr_text, detection_collection)
        
        return OCRDrugDetectionResponse(
            ocr_text=ocr_text,
            detected_drugs=detection_result["detected_drugs"],
            total_detected=detection_result["total_detected"],
            confidence_threshold=DRUG_DETECTION_THRESHOLD,
            best_match=detection_result["best_match"],
            detection_summary=detection_result["detection_summary"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"약품 탐지 중 오류 발생: {str(e)}")