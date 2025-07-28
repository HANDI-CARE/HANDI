"""
Gemma 모델 관련 API 엔드포인트들
"""
from fastapi import APIRouter, HTTPException
from app.schemas.llm import (
    HealthResponse, ServiceInfo,
    DrugAnalysisRequest, WarningResponse
)
from app.services.llm_service import get_llm, llm_instances
from app.core.config.config import (
    PROJECT_NAME, VERSION, MAX_GPU_LAYERS, N_THREADS, 
    CONTEXT_SIZE, N_BATCH, MAX_TOKENS_DEFAULT, TEMPERATURE_DEFAULT
)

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
        endpoints=["/drug-warning", "/llm-health", "/llm-info"],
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