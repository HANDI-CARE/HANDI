"""
LLM 관련 API 엔드포인트들
"""
from fastapi import APIRouter, HTTPException
from app.schemas.llm import (
    HealthResponse, ServiceInfo,
    DrugAnalysisRequest, WarningResponse
)
from app.utils.llm_utils import get_llm, llm_instances
from app.core.config import (
    PROJECT_NAME, VERSION, MAX_GPU_LAYERS, N_THREADS, 
    CONTEXT_SIZE, N_BATCH, MAX_TOKENS_DEFAULT, TEMPERATURE_DEFAULT
)

router = APIRouter()

@router.get("/llm-info", response_model=ServiceInfo, tags=["🤖 LLM Info"])
async def llm_service_info():
    """
    LLM 서비스 정보를 반환합니다.
    """
    return ServiceInfo(
        service_name=PROJECT_NAME,
        version=VERSION,
        model="Gemma-3-1B + Llama-3.2-Korean-Bllossom-3B",
        endpoints=["/drug-warning", "/drug-warning-llama", "/llm-health", "/llm-info"],
        documentation={
            "Swagger UI": "/docs",
            "ReDoc": "/redoc"
        }
    )

@router.get("/llm-health", response_model=HealthResponse, tags=["🤖 LLM Info"])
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
            "batch_size": N_BATCH,
            "threads": N_THREADS,
            "default_max_tokens": MAX_TOKENS_DEFAULT,
            "default_temperature": TEMPERATURE_DEFAULT,
            "available_models": ["gemma", "llama"] if llama_loaded else ["gemma"]
        }
    )


@router.post("/drug-warning", response_model=WarningResponse, tags=["📊 LLM Drug Analysis"])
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

@router.post("/drug-warning-llama", response_model=WarningResponse, tags=["📊 LLM Drug Analysis"])
async def generate_drug_warning_llama(request: DrugAnalysisRequest):
    """
    Llama 모델을 사용하여 약물 복용 주의사항을 생성합니다.
    
    **기능:**
    - Llama-3.2-Korean-Bllossom-3B 모델 사용
    - 한국어에 특화된 더욱 자연스러운 응답
    - 약물 상호작용 및 복용 가이드라인 제공
    """
    try:
        # Llama 모델 가져오기
        llm = get_llm("llama")
        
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
        
        # 채팅 형식으로 프롬프트 생성
        messages = [
            {
                "role": "user", 
                "content": f"""다음 약물들의 복용 주의사항을 한국어로 자세히 설명해주세요:

약물 목록: {drug_text}

다음 내용을 포함하여 설명해주세요:
1. 각 약물의 주요 효능과 주의사항
2. 올바른 복용 방법 및 시간
3. 주의해야 할 부작용 및 증상
4. 다른 약물과의 상호작용 (해당하는 경우)
5. 복용 중 피해야 할 음식이나 활동
6. 응급상황 시 대처방법

의료 전문가 수준의 정확한 정보를 일반인이 이해하기 쉽게 설명해주세요."""
            }
        ]
        
        # 모델 호출
        response = llm.create_chat_completion(
            messages=messages,
            max_tokens=1024,
            temperature=0.3,  # 의료 정보이므로 낮은 temperature 사용
            stop=["<|im_end|>", "</s>"]
        )
        
        # 응답 추출
        warning_text = response['choices'][0]['message']['content']
        tokens_used = response['usage']['total_tokens']
        
        return WarningResponse(
            warning_text=warning_text,
            model_used="Llama-3.2-Korean-Bllossom-3B",
            tokens_used=tokens_used
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"약물 주의사항 생성 중 오류 발생: {str(e)}")