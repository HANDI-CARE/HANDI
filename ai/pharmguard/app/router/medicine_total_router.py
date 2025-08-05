"""
약물 관련 API 엔드포인트들
"""
from fastapi import APIRouter, HTTPException, UploadFile, File
from typing import List
import asyncio
import json
import httpx

from app.schemas.medicine_total import (
    SearchRequest, SearchResponse, DrugInfo,
    HealthCheckResponse, CollectionInfo, CountResponse, 
    OCRDrugDetectionBasicResponse, OCRDrugDetectionDetailResponse,
    DrugInfoBasic, DrugInfoDetail, MedicineTotalDTO, DrugSummary,
    DrugSummaryRequest, DrugDetailInfo, GetAllInfoResponse
)
from app.services.chromadb_service import get_collection_with_embedding, chroma_client, collection
from app.services.ocr_service import perform_ocr_with_google_vision, detect_drugs_from_ocr_text
from app.core.config.config import CHROMADB_COLLECTION_NAME, DRUG_DETECTION_THRESHOLD, CHROMADB_HOST, CHROMADB_PORT
import chromadb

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
        
        # 검색 결과를 DrugInfoBasic 객체로 변환
        drug_results = []
        if results['ids'] and len(results['ids'][0]) > 0:
            for i in range(len(results['ids'][0])):
                distance = results['distances'][0][i]
                similarity_score = 1 - distance  # 거리를 유사도로 변환
                metadata = results['metadatas'][0][i]
                
                drug_info = DrugInfoBasic(
                    productName=metadata.get('품목명', ''),
                    extraInfo=metadata.get('상세내용', ''),
                    dosage=metadata.get('용량', ''),
                    manufacturer=metadata.get('업소명', ''),
                    appearance=metadata.get('성상', ''),
                    dosageForm=metadata.get('의약품제형', ''),
                    image=metadata.get('큰제품이미지', ''),
                    category=metadata.get('분류명', ''),
                    formCodeName=metadata.get('제형코드명', ''),
                    thicknessMm=metadata.get('크기두께', '')
                )
                drug_results.append(drug_info)
        
        return {
            "query": request.query,
            "results": drug_results,
            "total_found": len(drug_results)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"검색 중 오류 발생: {str(e)}")

@router.get("/health-chromadb", response_model=HealthCheckResponse)
async def healthcheck():
    """
    3. ChromaDB 헬스체크 API - ChromaDB 연결 상태와 모든 컬렉션의 정보를 확인합니다.
    
    **확인 항목:**
    - ChromaDB 서버 연결 상태
    - 모든 컬렉션 목록 및 각 컬렉션의 데이터 개수
    - 각 컬렉션의 접근 가능 여부
    
    **응답 예시:**
    ```json
    {
        "status": "healthy",
        "chromadb_connected": true,
        "collections": [
            {"name": "medicine_total_info", "count": 25518, "accessible": true},
            {"name": "senior_danger_medicine", "count": 1205, "accessible": true}
        ],
        "total_collections": 2,
        "message": "ChromaDB 정상 작동 중. 총 2개 컬렉션 발견"
    }
    ```
    """
    try:
        # ChromaDB 연결 상태 확인 - 전역 클라이언트가 없으면 직접 연결 시도
        client = chroma_client
        if not client:
            try:
                client = chromadb.HttpClient(host=CHROMADB_HOST, port=CHROMADB_PORT)
            except Exception as connect_error:
                return HealthCheckResponse(
                    status="error",
                    chromadb_connected=False,
                    collections=[],
                    total_collections=0,
                    message=f"ChromaDB 연결 실패: {str(connect_error)}"
                )
        
        try:
            # 모든 컬렉션 목록 조회
            collection_list = client.list_collections()
            collection_names = [col.name for col in collection_list]
            
            if not collection_names:
                return HealthCheckResponse(
                    status="warning",
                    chromadb_connected=True,
                    collections=[],
                    total_collections=0,
                    message="ChromaDB 연결됨. 하지만 컬렉션이 존재하지 않음"
                )
            
            # 각 컬렉션의 정보 수집
            collection_info_list = []
            total_accessible = 0
            
            for col_name in collection_names:
                try:
                    # 컬렉션 접근 및 카운트 조회
                    col = client.get_collection(col_name)
                    count = col.count()
                    collection_info_list.append(CollectionInfo(
                        name=col_name,
                        count=count,
                        accessible=True
                    ))
                    total_accessible += 1
                except Exception as col_error:
                    # 접근할 수 없는 컬렉션
                    collection_info_list.append(CollectionInfo(
                        name=col_name,
                        count=0,
                        accessible=False
                    ))
            
            # 상태 결정
            if total_accessible == len(collection_names):
                status = "healthy"
                message = f"ChromaDB 정상 작동 중. 총 {len(collection_names)}개 컬렉션 발견, 모든 컬렉션 접근 가능"
            elif total_accessible > 0:
                status = "warning"
                message = f"ChromaDB 연결됨. 총 {len(collection_names)}개 컬렉션 중 {total_accessible}개만 접근 가능"
            else:
                status = "error"
                message = f"ChromaDB 연결됨. 총 {len(collection_names)}개 컬렉션이 존재하지만 모두 접근 불가"
            
            return HealthCheckResponse(
                status=status,
                chromadb_connected=True,
                collections=collection_info_list,
                total_collections=len(collection_names),
                message=message
            )
            
        except Exception as collection_error:
            return HealthCheckResponse(
                status="error",
                chromadb_connected=True,
                collections=[],
                total_collections=0,
                message=f"ChromaDB 컬렉션 조회 실패: {str(collection_error)}"
            )
    
    except Exception as e:
        return HealthCheckResponse(
            status="error",
            chromadb_connected=False,
            collections=[],
            total_collections=0,
            message=f"ChromaDB 연결 확인 실패: {str(e)}"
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
        "collection_name": "medicine_total_info",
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

@router.post("/detect-drug-from-image")
async def detect_drug_from_image(file: UploadFile = File(...)):
    """
    4. 이미지 약품 탐지 API - 업로드된 이미지에서 OCR을 통해 약품명을 탐지하고 데이터베이스에서 매칭되는 기본 정보를 검색합니다.
    
    **처리 과정:**
    1. 업로드된 이미지 파일 검증
    2. Google Vision API를 통한 OCR 텍스트 추출
    3. 추출된 텍스트에서 약품명을 탐지하여 ChromaDB에서 검색
    4. 유사도 기반으로 매칭되는 기본 약품 정보 반환 (노인 위험 정보 제외)
    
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
        
        # Convert DrugInfo to DrugInfoBasic (기본 정보만, Spring 호환 형태)
        drug_info_basics = []
        drug_summaries = []
        
        for drug_info in detection_result["detected_drugs"]:
            # Spring 호환 형태로 생성 (camelCase 필드명 사용)
            basic_dto = DrugInfoBasic(
                productName=drug_info.productName or "",
                extraInfo=drug_info.extraInfo or "",
                dosage=drug_info.dosage or "",
                manufacturer=drug_info.manufacturer or "",
                appearance=drug_info.appearance or "",
                dosageForm=drug_info.dosageForm or "",
                image=drug_info.metadata.get('큰제품이미지', ''),
                category=drug_info.metadata.get('분류명', ''),
                formCodeName=drug_info.metadata.get('제형코드명', ''),
                thicknessMm=drug_info.metadata.get('크기두께', '')
            )
            drug_info_basics.append(basic_dto)
            
            # 약물 요약 정보 생성
            summary = DrugSummary(
                name=drug_info.productName or "",
                capacity=drug_info.dosage or ""
            )
            drug_summaries.append(summary)
        
        # Spring 호환 형태로 결과 변환
        spring_compatible_candidates = []
        for drug in drug_info_basics:
            spring_drug = {
                "productName": drug.productName,
                "extraInfo": drug.extraInfo,
                "dosage": drug.dosage,
                "manufacturer": drug.manufacturer,
                "appearance": drug.appearance,
                "dosageForm": drug.dosageForm,
                "image": drug.image,
                "category": drug.category,
                "formCodeName": drug.formCodeName,
                "thicknessMm": drug.thicknessMm
            }
            spring_compatible_candidates.append(spring_drug)
        
        return {
            "drug_candidates": spring_compatible_candidates,
            "drug_summary": [{"name": summary.name, "capacity": summary.capacity} for summary in drug_summaries]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"약품 탐지 중 오류 발생: {str(e)}")

@router.post("/get-all-info-from-image", response_model=GetAllInfoResponse)
async def get_all_info_from_image(request: DrugSummaryRequest):
    """
    drug_summary 입력을 받아 약품의 모든 관련 정보를 수집합니다.
    
    **처리 과정:**
    1. 입력받은 drug_summary (약물명, 용량)를 기반으로 검색
    2. 각 약품에 대해 의약품 상세 정보 검색
    3. 노인 위험 약물 검색 (있는 경우만)
    4. 성분별 노인 위험 성분 검색 (있는 경우만)
    5. 모든 정보를 통합하여 반환
    
    **입력 형식:**
    ```json
    {
      "drug_summary": [
        {"name": "타가틴정", "capacity": "100mg"},
        {"name": "팜시버정", "capacity": "250mg"}
      ]
    }
    ```
    
    **출력 형식:**
    ```json
    {
      "drug_details": [
        {
          "의약품_상세_정보": { /* 의약품 상세 정보 */ },
          "노인_위험_약물_결과": { /* 노인 위험 약물 정보 (있는 경우만) */ },
          "노인_위험_성분_결과": [ /* 노인 위험 성분 정보 (있는 경우만) */ ]
        }
      ]
    }
    ```
    """
    try:
        drug_details = []
        
        # 서비스 함수 직접 호출로 변경
        from app.services.medicine_search_service import (
            search_medicine_detail_direct,
            search_senior_danger_medicine_direct,
            search_senior_danger_ingredients_direct
        )
        
        for drug_summary in request.drug_summary:
            # 1. 의약품 상세 정보 검색
            medicine_detail_info = search_medicine_detail_direct(
                drug_summary.name, drug_summary.capacity
            )
            
            # 중복 필드 제거 - id, 품목명, 제품명 중 품목명만 유지
            if medicine_detail_info:
                # id 제거 (품목명과 동일한 경우)
                if medicine_detail_info.get('id') == medicine_detail_info.get('품목명'):
                    medicine_detail_info.pop('id', None)
                
                # 제품명 제거 (품목명과 동일한 경우)
                if medicine_detail_info.get('제품명') == medicine_detail_info.get('품목명'):
                    medicine_detail_info.pop('제품명', None)
            
            # 2. 노인 위험 약물 검색
            senior_danger_medicine = search_senior_danger_medicine_direct(
                drug_summary.name, drug_summary.capacity
            )
            
            # 3. 노인 위험 성분 검색 (의약품 상세 정보에서 성분 추출 후 검색)
            senior_danger_ingredients = []
            if medicine_detail_info and medicine_detail_info.get('성분'):
                senior_danger_ingredients = search_senior_danger_ingredients_direct(
                    medicine_detail_info.get('성분', '')
                )
            
            # DrugDetailInfo 구성 - null 값은 전달하지 않음 (exclude_none=True로 인해 응답에서 제외됨)
            drug_detail_data = {
                "의약품_상세_정보": medicine_detail_info or {}
            }
            
            # null이 아닌 경우만 추가
            if senior_danger_medicine:
                drug_detail_data["노인_위험_약물_결과"] = senior_danger_medicine
            if senior_danger_ingredients:
                drug_detail_data["노인_위험_성분_결과"] = senior_danger_ingredients
            
            drug_detail = DrugDetailInfo(**drug_detail_data)
            drug_details.append(drug_detail)
        
        return GetAllInfoResponse(
            drug_details=drug_details
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"약품 상세 정보 수집 중 오류 발생: {str(e)}")

async def search_senior_danger_medicine_detail(client: httpx.AsyncClient, detail_dto: DrugInfoDetail):
    """노인 위험 약물 검색 - Detail용"""
    try:
        search_data = {
            "name": detail_dto.품목명,
            "capacity": detail_dto.용량 if detail_dto.용량 else None
        }
        
        response = await client.post(
            "http://localhost:9090/api/v1/senior-danger/medicine-search",
            json=search_data,
            timeout=10.0
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get("found"):
                detail_dto.노인_위험_약물_결과 = result.get("data")
                
    except Exception as e:
        # 검색 실패 시에도 계속 진행
        print(f"노인 위험 약물 검색 실패: {e}")

async def search_senior_danger_ingredients_detail(client: httpx.AsyncClient, detail_dto: DrugInfoDetail):
    """노인 위험 성분 검색 - Detail용"""
    try:
        ingredient_results = []
        
        # 상세내용에서 성분명 추출 (/ 기준으로 분할)
        if detail_dto.상세내용:
            ingredients = [ingredient.strip() for ingredient in detail_dto.상세내용.split('/')]
            
            for ingredient in ingredients:
                if ingredient:  # 빈 문자열이 아닌 경우만
                    search_data = {"name": ingredient}
                    
                    response = await client.post(
                        "http://localhost:9090/api/v1/senior-danger-ingredient/ingredient-search",
                        json=search_data,
                        timeout=10.0
                    )
                    
                    if response.status_code == 200:
                        result = response.json()
                        if result.get("found"):
                            ingredient_results.append(result.get("data"))
        
        if ingredient_results:
            detail_dto.노인_위험_성분_결과 = ingredient_results
            
    except Exception as e:
        # 검색 실패 시에도 계속 진행
        print(f"노인 위험 성분 검색 실패: {e}")

async def search_medicine_detail_detail(client: httpx.AsyncClient, detail_dto: DrugInfoDetail):
    """의약품 상세 정보 검색 - Detail용"""
    try:
        search_data = {
            "name": detail_dto.품목명,
            "capacity": detail_dto.용량 if detail_dto.용량 else None
        }
        
        response = await client.post(
            "http://localhost:9090/api/v1/medicine-detail/search",
            json=search_data,
            timeout=10.0
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get("found"):
                detail_dto.의약품_상세_정보 = result.get("data")
                
    except Exception as e:
        # 검색 실패 시에도 계속 진행
        print(f"의약품 상세 정보 검색 실패: {e}")

# 기존 함수들은 하위 호환성을 위해 유지
async def search_senior_danger_medicine(client: httpx.AsyncClient, medicine_dto: MedicineTotalDTO):
    """노인 위험 약물 검색 - 하위 호환성용"""
    try:
        search_data = {
            "name": medicine_dto.품목명,
            "capacity": medicine_dto.용량 if medicine_dto.용량 else None
        }
        
        response = await client.post(
            "http://localhost:9090/api/v1/senior-danger/medicine-search",
            json=search_data,
            timeout=10.0
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get("found"):
                medicine_dto.노인_위험_약물_결과 = result.get("data")
                
    except Exception as e:
        print(f"노인 위험 약물 검색 실패: {e}")

async def search_senior_danger_ingredients(client: httpx.AsyncClient, medicine_dto: MedicineTotalDTO):
    """노인 위험 성분 검색 - 하위 호환성용"""
    try:
        ingredient_results = []
        
        if medicine_dto.상세내용:
            ingredients = [ingredient.strip() for ingredient in medicine_dto.상세내용.split('/')]
            
            for ingredient in ingredients:
                if ingredient:
                    search_data = {"name": ingredient}
                    
                    response = await client.post(
                        "http://localhost:9090/api/v1/senior-danger-ingredient/ingredient-search",
                        json=search_data,
                        timeout=10.0
                    )
                    
                    if response.status_code == 200:
                        result = response.json()
                        if result.get("found"):
                            ingredient_results.append(result.get("data"))
        
        if ingredient_results:
            medicine_dto.노인_위험_성분_결과 = ingredient_results
            
    except Exception as e:
        print(f"노인 위험 성분 검색 실패: {e}")

# 새로운 검색 함수들 (drug_summary 전용)
async def search_medicine_detail_by_name_capacity(client: httpx.AsyncClient, name: str, capacity: str):
    """약물명과 용량으로 의약품 상세 정보 검색"""
    try:
        search_data = {
            "name": name,
            "capacity": capacity if capacity else None
        }
        
        response = await client.post(
            "http://localhost:9090/api/v1/medicine-detail/search",
            json=search_data,
            timeout=10.0
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get("found"):
                return result.get("data")
        return None
                
    except Exception as e:
        print(f"의약품 상세 정보 검색 실패: {e}")
        return None

async def search_senior_danger_medicine_by_name_capacity(client: httpx.AsyncClient, name: str, capacity: str):
    """약물명과 용량으로 노인 위험 약물 검색"""
    try:
        search_data = {
            "name": name,
            "capacity": capacity if capacity else None
        }
        
        response = await client.post(
            "http://localhost:9090/api/v1/senior-danger/medicine-search",
            json=search_data,
            timeout=10.0
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get("found"):
                return result.get("data")
        return None
                
    except Exception as e:
        print(f"노인 위험 약물 검색 실패: {e}")
        return None

async def search_senior_danger_ingredients_by_component(client: httpx.AsyncClient, component_text: str):
    """성분 텍스트로 노인 위험 성분 검색"""
    try:
        ingredient_results = []
        
        if component_text:
            # 성분명을 / 기준으로 분할
            ingredients = [ingredient.strip() for ingredient in component_text.split('/')]
            
            for ingredient in ingredients:
                if ingredient:
                    search_data = {"name": ingredient}
                    
                    response = await client.post(
                        "http://localhost:9090/api/v1/senior-danger-ingredient/ingredient-search",
                        json=search_data,
                        timeout=10.0
                    )
                    
                    if response.status_code == 200:
                        result = response.json()
                        if result.get("found"):
                            ingredient_results.append(result.get("data"))
        
        return ingredient_results if ingredient_results else None
            
    except Exception as e:
        print(f"노인 위험 성분 검색 실패: {e}")
        return None

# 기존 함수들 (하위 호환성용)
async def search_medicine_detail(client: httpx.AsyncClient, medicine_dto: MedicineTotalDTO):
    """의약품 상세 정보 검색 - 하위 호환성용"""
    try:
        search_data = {
            "name": medicine_dto.품목명,
            "capacity": medicine_dto.용량 if medicine_dto.용량 else None
        }
        
        response = await client.post(
            "http://localhost:9090/api/v1/medicine-detail/search",
            json=search_data,
            timeout=10.0
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get("found"):
                medicine_dto.의약품_상세_정보 = result.get("data")
                
    except Exception as e:
        print(f"의약품 상세 정보 검색 실패: {e}")