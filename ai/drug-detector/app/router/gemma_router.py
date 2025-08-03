"""
Gemma 모델 관련 API 엔드포인트들
"""
import time
from fastapi import APIRouter, HTTPException, UploadFile, File
from app.schemas.llm import (
    HealthResponse, ServiceInfo,
    DrugAnalysisRequest, WarningResponse,
    DrugInfoAnalysisRequest, DrugInfoAnalysisResponse,
    DrugInfoAnalysisFromImageResponse
)
from app.services.llm_service import get_llm, llm_instances
from app.services.chromadb_service import get_collection_with_embedding
from app.services.ocr_service import perform_ocr_with_google_vision, detect_drugs_from_ocr_text
from app.core.config.config import (
    PROJECT_NAME, VERSION, MAX_GPU_LAYERS, N_THREADS, 
    CONTEXT_SIZE, N_BATCH, MAX_TOKENS_DEFAULT, TEMPERATURE_DEFAULT,
    CHROMADB_COLLECTION_NAME
)
import httpx
import asyncio
import json

router = APIRouter()

@router.get("/llm-info", response_model=ServiceInfo, tags=["🤖 Gemma LLM"])
async def llm_service_info():
    """
    LLM 서비스 정보를 반환합니다.
    """
    return ServiceInfo(
        service_name=PROJECT_NAME,
        version=VERSION,
        model="Gemma-3-1B",
        endpoints=["/drug-warning", "/drug-info-analysis", "/llm-health", "/llm-info"],
        documentation={
            "Swagger UI": "/docs",
            "ReDoc": "/redoc"
        }
    )

@router.get("/llm-health", response_model=HealthResponse, tags=["🤖 Gemma LLM"])
async def llm_health_check():
    """
    LLM 모델 상태 및 정보를 확인합니다.
    """
    gemma_loaded = llm_instances["gemma"] is not None
    
    return HealthResponse(
        status="healthy" if gemma_loaded else "loading",
        model_loaded=gemma_loaded,
        model_name="Gemma-3-1B" if gemma_loaded else "None",
        model_path=None,
        config={
            "execution_mode": "GPU_ACCELERATED" if MAX_GPU_LAYERS != 0 else "CPU_ONLY",
            "gpu_layers": MAX_GPU_LAYERS,
            "context_size": CONTEXT_SIZE,
            "batch_size": N_BATCH,
            "threads": N_THREADS,
            "default_max_tokens": MAX_TOKENS_DEFAULT,
            "default_temperature": TEMPERATURE_DEFAULT,
            "available_models": ["gemma"] if gemma_loaded else []
        }
    )


@router.post("/drug-warning", response_model=WarningResponse, tags=["🤖 Gemma LLM"])
async def generate_drug_warning(request: DrugAnalysisRequest):
    """
    Gemma 모델을 사용하여 약물 복용 주의사항을 생성합니다.
    
    **기능:**
    - 탐지된 약물 데이터를 분석하여 복용 주의사항 생성
    - 다중 약물 복용 시 상호작용 검토
    - 개인화된 복약 가이드라인 제공
    
    **요청 예시:**
    ```json
    {
        "drug_data": [
            {
                "id": "202106092",
                "score": 0.8716,
                "품목명": "타이레놀정",
                "상세내용": "아세트아미노펜",
                "용량": "500밀리그람"
            }
        ]
    }
    ```
    """
    try:
        # Gemma 모델 가져오기
        llm = get_llm("gemma")
        
        # 약물 데이터를 문자열로 변환
        drug_list = []
        for drug in request.drug_data:
            drug_name = drug.get('품목명', '알 수 없는 약물')
            drug_detail = drug.get('상세내용', '')
            drug_dosage = drug.get('용량', '')
            
            drug_desc = drug_name
            if drug_detail:
                drug_desc += f" ({drug_detail})"
            if drug_dosage:
                drug_desc += f" {drug_dosage}"
            
            drug_list.append(drug_desc)
        
        drug_text = ", ".join(drug_list)
        
        # 프롬프트 생성
        prompt = f"""다음 약물들의 복용 주의사항을 한국어로 설명해주세요:

약물 목록: {drug_text}

다음 내용을 포함하여 설명해주세요:
1. 각 약물의 주요 효능과 주의사항
2. 복용 방법 및 시간
3. 부작용 및 주의해야 할 증상
4. 다른 약물과의 상호작용 (해당하는 경우)
5. 복용 시 피해야 할 음식이나 활동

전문적이지만 일반인이 이해하기 쉽게 설명해주세요."""

        # 모델 호출
        response = llm.create_completion(
            prompt=prompt,
            max_tokens=1024,
            temperature=0.3,  # 의료 정보이므로 낮은 temperature 사용
            stop=["<|im_end|>", "</s>"]
        )
        
        # 응답 추출
        warning_text = response['choices'][0]['text'].strip()
        tokens_used = response['usage']['total_tokens']
        
        return WarningResponse(
            warning_text=warning_text,
            model_used="Gemma-3-1B",
            tokens_used=tokens_used
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"약물 주의사항 생성 중 오류 발생: {str(e)}")

@router.post("/drug-info-analysis", response_model=DrugInfoAnalysisFromImageResponse, tags=["🤖 Gemma LLM"])
async def analyze_drug_info_from_image(
    file: UploadFile = File(...),
    max_tokens: int = 8192,
    temperature: float = 0.3
):
    """
    이미지에서 약물을 탐지하고 Gemma 모델을 사용하여 노인 환자를 위한 정보를 생성합니다.
    
    **기능:**
    - 이미지 파일을 업로드하여 OCR로 약물 탐지
    - 탐지된 약물에 대해 모든 관련 정보 수집 (노인 위험 약물, 성분, 상세 정보)
    - 각 약물별 노인 환자 관점에서 핵심 정보 요약
    - 효능 및 효과, 용법 및 용량, 복약 정보를 구조화된 JSON으로 반환
    
    **처리 과정:**
    1. 이미지에서 OCR로 텍스트 추출
    2. 약물명 탐지 및 데이터베이스 검색
    3. 노인 위험 약물/성분 검색
    4. 의약품 상세 정보 검색
    5. LLM을 통한 노인 환자 맞춤 정보 생성
    
    **입력:**
    - file: 이미지 파일 (JPG, PNG, GIF 등)
    - max_tokens: 최대 생성 토큰 수 (기본값: 8192)
    - temperature: 생성 온도 (기본값: 0.3)
    
    **출력 형식:**
    각 약물별로 다음 구조의 JSON 객체 생성:
    ```json
    {
      "약물명": {
        "효능 및 효과": "노인 환자에게 해당하는 효능 및 효과",
        "용법 및 용량": "노인 환자를 위한 용법 및 용량",
        "복약 정보": "노인 환자를 위한 복용 주의사항"
      }
    }
    ```
    """
    try:
        start_time = time.time()
        
        # 1. 파일 유효성 검사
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
        
        # 2. OCR 수행
        ocr_text = perform_ocr_with_google_vision(file_content)
        
        # 3. ChromaDB 컬렉션 가져오기 및 약품 탐지
        detection_collection = get_collection_with_embedding(CHROMADB_COLLECTION_NAME)
        detection_result = detect_drugs_from_ocr_text(ocr_text, detection_collection)
        
        # 4. 탐지된 약물에 대해 추가 정보 수집 (get-all-info-from-image와 동일한 로직)
        medicine_total_dtos = []
        
        async with httpx.AsyncClient() as client:
            for drug_info in detection_result["detected_drugs"]:
                # 기본 정보 설정
                from app.schemas.medicine_total import MedicineTotalDTO
                medicine_dto = MedicineTotalDTO(
                    품목명=drug_info.productName or "",
                    상세내용=drug_info.extraInfo or "",
                    용량=drug_info.dosage or "",
                    업소명=drug_info.manufacturer or "",
                    성상=drug_info.appearance or "",
                    의약품제형=drug_info.dosageForm or "",
                    큰제품이미지=drug_info.metadata.get('큰제품이미지', ''),
                    분류명=drug_info.metadata.get('분류명', ''),
                    제형코드명=drug_info.metadata.get('제형코드명', ''),
                    크기두께=drug_info.metadata.get('크기두께', ''),
                    노인_위험_약물_결과=None,
                    노인_위험_성분_결과=None,
                    의약품_상세_정보=None
                )
                
                # 노인 위험 약물 검색
                await search_senior_danger_medicine(client, medicine_dto)
                
                # 노인 위험 성분 검색
                await search_senior_danger_ingredients(client, medicine_dto)
                
                # 의약품 상세 정보 검색
                await search_medicine_detail(client, medicine_dto)
                
                medicine_total_dtos.append(medicine_dto)
        
        # 5. Gemma 모델을 사용한 분석
        llm = get_llm("gemma")
        
        def clean_text(text):
            """텍스트에서 제어 문자 및 특수 문자를 정리"""
            if not text or text == '정보 없음':
                return '정보 없음'
            cleaned = str(text).replace('\r\n', ' ').replace('\n', ' ').replace('\r', ' ')
            cleaned = ' '.join(cleaned.split())
            return cleaned if cleaned.strip() else '정보 없음'
        
        # 약물 정보 추출 및 프롬프트 구성
        drug_info_text = ""
        
        for i, drug in enumerate(medicine_total_dtos, 1):
            drug_name = clean_text(drug.품목명 or f'약물{i}')
            
            drug_info_text += f"\n=== {drug_name} ===\n"
            drug_info_text += f"성분: {clean_text(drug.상세내용)}\n"
            drug_info_text += f"용량: {clean_text(drug.용량)}\n"
            drug_info_text += f"제조업체: {clean_text(drug.업소명)}\n"
            drug_info_text += f"성상: {clean_text(drug.성상)}\n"
            drug_info_text += f"분류명: {clean_text(drug.분류명)}\n"
            
            # 의약품 상세 정보가 있는 경우 추가
            if drug.의약품_상세_정보:
                detail_info = drug.의약품_상세_정보
                drug_info_text += f"효능및효과: {clean_text(detail_info.get('효능및효과'))}\n"
                drug_info_text += f"용법및용량: {clean_text(detail_info.get('용법및용량'))}\n"
                drug_info_text += f"복약정보: {clean_text(detail_info.get('복약정보'))}\n"
            
            # 노인 위험 약물 정보가 있는 경우 추가
            if drug.노인_위험_약물_결과:
                drug_info_text += f"노인 위험 약물 정보: {clean_text(drug.노인_위험_약물_결과)}\n"
            
            # 노인 위험 성분 정보가 있는 경우 추가
            if drug.노인_위험_성분_결과:
                drug_info_text += f"노인 위험 성분 정보: {clean_text(drug.노인_위험_성분_결과)}\n"
            
            drug_info_text += "\n"
        
        # 6. 프롬프트 생성 및 LLM 호출
        if not medicine_total_dtos:
            raise HTTPException(status_code=404, detail="이미지에서 약물을 탐지할 수 없습니다")
        
        prompt = f"""당신은 시니어 환자를 전문으로 하는 약사 또는 의약품 정보 전문가입니다. 당신의 임무는 주어진 여러 의약품의 허가 정보 텍스트를 분석하여, 각 약물별로 노인 환자의 관점에서 핵심 정보를 요약하고 재구성하는 것입니다.

답변은 반드시 제공된 텍스트 내용에만 근거해야 하며, 의학적으로 정확하고 이해하기 쉽게 작성되어야 합니다. 특히 '사용상의 주의사항' 항목에 있는 노인 관련 내용을 주의 깊게 살펴보고 답변에 반영하세요.

아래는 분석해야 할 약물 정보입니다.

{drug_info_text}

위 약물 정보 분석을 바탕으로, 각 약물의 이름(drug_name)을 최상위 키(key)로 사용하는 JSON 객체를 생성해 주세요. 각 약물 객체는 다음 세 가지 키를 가져야 합니다.

다른 설명 없이, 오직 아래 명시된 구조의 JSON 형식으로만 출력해 주세요.

{{
  "약물 이름 1": {{
    "효능 및 효과": "노인 환자에게 해당하는 효능 및 효과를 간결하게 요약",
    "용법 및 용량": "노인 환자를 위한 용법 및 용량을 명확히 기재. '사용상 주의사항'의 노인 투여 관련 내용을 반드시 참고하여 정리",
    "복약 정보": "노인 환자가 이해하기 쉽도록 복용 시 주의사항, 주요 부작용, 상호작용 등을 종합하여 가독성 높게 정리"
  }},
  "약물 이름 2": {{
    "효능 및 효과": "노인 환자에게 해당하는 효능 및 효과를 간결하게 요약",
    "용법 및 용량": "노인 환자를 위한 용법 및 용량을 명확히 기재. '사용상 주의사항'의 노인 투여 관련 내용을 반드시 참고하여 정리",
    "복약 정보": "노인 환자가 이해하기 쉽도록 복용 시 주의사항, 주요 부작용, 상호작용 등을 종합하여 가독성 높게 정리"
  }}
}}"""

        # 모델 호출
        response = llm.create_completion(
            prompt=prompt,
            max_tokens=max_tokens,
            temperature=temperature,
            stop=["<|im_end|>", "</s>"]
        )
        
        # 처리 시간 계산
        processing_time = time.time() - start_time
        
        # 응답 추출 및 마크다운 문법 제거
        analysis_result = response['choices'][0]['text'].strip()
        
        # 마크다운 문법 제거 (```json, ```, ```등)
        if analysis_result.startswith('```json'):
            analysis_result = analysis_result[7:]  # ```json 제거
        elif analysis_result.startswith('```'):
            analysis_result = analysis_result[3:]   # ``` 제거
        
        if analysis_result.endswith('```'):
            analysis_result = analysis_result[:-3]  # 끝의 ``` 제거
        
        analysis_result = analysis_result.strip()  # 앞뒤 공백 제거
        
        tokens_used = response['usage']['total_tokens']
        
        # Spring 호환 형태로 약물 정보 변환
        spring_compatible_drugs = []
        for drug in medicine_total_dtos:
            spring_drug = {
                "productName": drug.품목명 or "",
                "extraInfo": drug.상세내용 or "",
                "dosage": drug.용량 or "",
                "manufacturer": drug.업소명 or "",
                "appearance": drug.성상 or "",
                "dosageForm": drug.의약품제형 or "",
                "image": drug.큰제품이미지 or "",
                "category": drug.분류명 or "",
                "formCodeName": drug.제형코드명 or "",
                "thicknessMm": drug.크기두께 or ""
            }
            spring_compatible_drugs.append(spring_drug)
        
        return DrugInfoAnalysisFromImageResponse(
            drug_candidates=spring_compatible_drugs,
            analysis_result=analysis_result,
            model_used="Gemma-3-1B",
            tokens_used=tokens_used,
            processing_time=round(processing_time, 2)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"이미지 약물 정보 분석 중 오류 발생: {str(e)}")

# 기존 get-all-info-from-image와 동일한 헬퍼 함수들
async def search_senior_danger_medicine(client: httpx.AsyncClient, medicine_dto):
    """노인 위험 약물 검색"""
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

async def search_senior_danger_ingredients(client: httpx.AsyncClient, medicine_dto):
    """노인 위험 성분 검색"""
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

async def search_medicine_detail(client: httpx.AsyncClient, medicine_dto):
    """의약품 상세 정보 검색"""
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

