"""
Gemma 모델 관련 API 엔드포인트들
"""
import time
from fastapi import APIRouter, HTTPException, UploadFile, File
from app.schemas.llm import (
    HealthResponse, ServiceInfo,
    DrugAnalysisRequest, WarningResponse,
    DrugInfoAnalysisRequest, DrugInfoAnalysisResponse,
    DrugInfoAnalysisFromImageResponse, DrugInfoAnalysisMultiResponse, IndividualDrugResult
)
from app.services.llm_service import get_llm, llm_instances
from app.services.chromadb_service import get_collection_with_embedding
from app.services.ocr_service import perform_ocr_with_google_vision, detect_drugs_from_ocr_text
from app.services.senior_danger_service import get_senior_danger_collection, get_senior_danger_ingredient_collection
from app.core.config.config import (
    PROJECT_NAME, VERSION, MAX_GPU_LAYERS, N_THREADS, 
    CONTEXT_SIZE, N_BATCH, MAX_TOKENS_DEFAULT, TEMPERATURE_DEFAULT,
    CHROMADB_COLLECTION_NAME
)
import asyncio
import json
import re
import httpx
import concurrent.futures
from functools import partial
import logging
import threading
import gc
import psutil
import os

router = APIRouter()

# LLM 모델 접근 동기화를 위한 락
llm_lock = threading.Lock()

@router.get("/llm-info", response_model=ServiceInfo, tags=["🤖 Gemma LLM"])
async def llm_service_info():
    """
    LLM 서비스 정보를 반환합니다.
    """
    return ServiceInfo(
        service_name=PROJECT_NAME,
        version=VERSION,
        model="Gemma-3-1B",
        endpoints=["/drug-warning", "/drug-info-analysis", "/drug-info-analysis-multi", "/llm-health", "/llm-info"],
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

@router.post("/drug-info-analysis", response_model=DrugInfoAnalysisResponse, tags=["🤖 Gemma LLM"])
async def analyze_drug_info(
    request: DrugInfoAnalysisRequest
):
    """
    약품 목록을 받아 Gemma 모델을 사용하여 노인 환자를 위한 정보를 생성합니다.
    
    **기능:**
    - 약품명과 용량 또는 함량 배열을 받아 처리
    - 각 약물에 대해 모든 관련 정보 수집 (노인 위험 약물, 성분, 상세 정보)
    - 각 약물별 노인 환자 관점에서 핵심 정보 요약
    - 효능 및 효과, 용법 및 용량, 복약 정보를 구조화된 JSON으로 반환
    
    **처리 과정:**
    1. 약품명과 용량으로 데이터베이스 검색
    2. 노인 위험 약물/성분 검색
    3. 의약품 상세 정보 검색
    4. LLM을 통한 노인 환자 맞춤 정보 생성
    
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
        
        # 1. 입력 데이터 검증
        if not request.drug_summary:
            raise HTTPException(status_code=400, detail="약품 목록이 비어있습니다")
        
        # 2. 약품별 정보 수집
        medicine_total_dtos = []
        
        for drug_item in request.drug_summary:
            # 기본 정보 설정
            from app.schemas.medicine_total import MedicineTotalDTO
            medicine_dto = MedicineTotalDTO(
                품목명=drug_item.name,
                상세내용="",
                용량=drug_item.capacity,
                업소명="",
                성상="",
                의약품제형="",
                큰제품이미지="",
                분류명="",
                제형코드명="",
                크기두께="",
                노인_위험_약물_결과=None,
                노인_위험_성분_결과=None,
                의약품_상세_정보=None
            )
            
            # 노인 위험 약물 검색
            search_senior_danger_medicine_direct(medicine_dto)
            
            # 노인 위험 성분 검색
            search_senior_danger_ingredients_direct(medicine_dto)
            
            # 의약품 상세 정보 검색
            search_medicine_detail_direct(medicine_dto)
            
            medicine_total_dtos.append(medicine_dto)
        
        # 3. Gemma 모델을 사용한 분석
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
                drug_info_text += f"효능및효과: {clean_text(detail_info.효능및효과)}\n"
                drug_info_text += f"용법및용량: {clean_text(detail_info.용법및용량)}\n"
                drug_info_text += f"복약정보: {clean_text(detail_info.복약정보)}\n"
            
            # 노인 위험 약물 정보가 있는 경우 추가
            if drug.노인_위험_약물_결과:
                drug_info_text += f"노인 위험 약물 정보: {clean_text(drug.노인_위험_약물_결과)}\n"
            
            # 노인 위험 성분 정보가 있는 경우 추가
            if drug.노인_위험_성분_결과:
                drug_info_text += f"노인 위험 성분 정보: {clean_text(drug.노인_위험_성분_결과)}\n"
            
            drug_info_text += "\n"
        
        # 4. 프롬프트 생성 및 LLM 호출
        if not medicine_total_dtos:
            raise HTTPException(status_code=404, detail="요청된 약물에 대한 정보를 찾을 수 없습니다")
        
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
            max_tokens=request.max_tokens,
            temperature=request.temperature,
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
        
        return DrugInfoAnalysisResponse(
            analysis_result=analysis_result,
            model_used="Gemma-3-1B",
            tokens_used=tokens_used,
            processing_time=round(processing_time, 2)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"약물 정보 분석 중 오류 발생: {str(e)}")


@router.post("/drug-info-analysis-multi", response_model=DrugInfoAnalysisMultiResponse, tags=["🤖 Gemma LLM"])
async def analyze_drug_info_multi(
    request: DrugInfoAnalysisRequest
):
    """
    약품 목록을 받아 각 약물별로 멀티 쓰레드로 Gemma 모델을 사용하여 노인 환자를 위한 정보를 생성합니다.
    
    **GPU 환경 처리:**
    - GPU 사용 시: 안정성을 위해 단일 쓰레드로 순차 처리 (GPU 메모리 충돌 방지)
    - CPU 사용 시: 멀티 쓰레드로 병렬 처리 가능
    
    **기능:**
    - 각 약물에 대해 LLM 처리 (max_tokens 1500 적용)
    - GPU 환경에서도 안정적인 처리 보장
    - 각 약물별 노인 환자 관점에서 핵심 정보 요약
    - 모든 결과를 합쳐서 통합 JSON 응답
    
    **처리 과정:**
    1. GPU 사용 여부 확인
    2. GPU 사용 시 순차 처리, CPU 사용 시 병렬 처리
    3. 개별 결과를 하나의 JSON 객체로 통합
    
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
    통합된 JSON 객체:
    ```json
    {
      "약물명1": {
        "효능 및 효과": "노인 환자에게 해당하는 효능 및 효과",
        "용법 및 용량": "노인 환자를 위한 용법 및 용량",
        "복약 정보": "노인 환자를 위한 복용 주의사항"
      },
      "약물명2": {
        "효능 및 효과": "...",
        "용법 및 용량": "...",
        "복약 정보": "..."
      }
    }
    ```
    """
    try:
        start_time = time.time()
        
        # 1. 입력 데이터 검증
        if not request.drug_summary:
            raise HTTPException(status_code=400, detail="약품 목록이 비어있습니다")
        
        # 2. 각 약물별로 처리할 함수 정의
        def process_single_drug(drug_item):
            """단일 약물 정보 처리 함수"""
            thread_id = threading.current_thread().ident
            thread_name = threading.current_thread().name
            
            logging.info(f"[Thread-{thread_id}] Starting processing for drug: {drug_item.name}")
            start_time = time.time()
            
            try:
                # 약물별 정보 수집
                from app.schemas.medicine_total import MedicineTotalDTO
                medicine_dto = MedicineTotalDTO(
                    품목명=drug_item.name,
                    상세내용="",
                    용량=drug_item.capacity,
                    업소명="",
                    성상="",
                    의약품제형="",
                    큰제품이미지="",
                    분류명="",
                    제형코드명="",
                    크기두께="",
                    노인_위험_약물_결과=None,
                    노인_위험_성분_결과=None,
                    의약품_상세_정보=None
                )
                
                # 노인 위험 약물/성분 및 의약품 상세 정보 검색
                logging.info(f"[Thread-{thread_id}] Searching senior danger medicine for: {drug_item.name}")
                search_senior_danger_medicine_direct(medicine_dto)
                
                logging.info(f"[Thread-{thread_id}] Searching senior danger ingredients for: {drug_item.name}")
                search_senior_danger_ingredients_direct(medicine_dto)
                
                logging.info(f"[Thread-{thread_id}] Searching medicine detail for: {drug_item.name}")
                search_medicine_detail_direct(medicine_dto)
                
                # LLM 처리용 텍스트 생성
                def clean_text(text):
                    if not text or text == '정보 없음':
                        return '정보 없음'
                    cleaned = str(text).replace('\r\n', ' ').replace('\n', ' ').replace('\r', ' ')
                    cleaned = ' '.join(cleaned.split())
                    return cleaned if cleaned.strip() else '정보 없음'
                
                drug_name = clean_text(medicine_dto.품목명 or drug_item.name)
                drug_info_text = f"\n=== {drug_name} ===\n"
                drug_info_text += f"성분: {clean_text(medicine_dto.상세내용)}\n"
                drug_info_text += f"용량: {clean_text(medicine_dto.용량)}\n"
                drug_info_text += f"제조업체: {clean_text(medicine_dto.업소명)}\n"
                drug_info_text += f"성상: {clean_text(medicine_dto.성상)}\n"
                drug_info_text += f"분류명: {clean_text(medicine_dto.분류명)}\n"
                
                # 의약품 상세 정보 추가
                if medicine_dto.의약품_상세_정보:
                    detail_info = medicine_dto.의약품_상세_정보
                    drug_info_text += f"효능및효과: {clean_text(detail_info.효능및효과)}\n"
                    drug_info_text += f"용법및용량: {clean_text(detail_info.용법및용량)}\n"
                    drug_info_text += f"복약정보: {clean_text(detail_info.복약정보)}\n"
                
                # 노인 위험 정보 추가
                if medicine_dto.노인_위험_약물_결과:
                    drug_info_text += f"노인 위험 약물 정보: {clean_text(medicine_dto.노인_위험_약물_결과)}\n"
                
                if medicine_dto.노인_위험_성분_결과:
                    drug_info_text += f"노인 위험 성분 정보: {clean_text(medicine_dto.노인_위험_성분_결과)}\n"
                
                # LLM 프롬프트 생성
                prompt = f"""당신은 시니어 환자를 전문으로 하는 약사 또는 의약품 정보 전문가입니다. 당신의 임무는 주어진 의약품의 허가 정보 텍스트를 분석하여, 노인 환자의 관점에서 핵심 정보를 요약하고 재구성하는 것입니다.

답변은 반드시 제공된 텍스트 내용에만 근거해야 하며, 의학적으로 정확하고 이해하기 쉽게 작성되어야 합니다. 특히 '사용상의 주의사항' 항목에 있는 노인 관련 내용을 주의 깊게 살펴보고 답변에 반영하세요.

아래는 분석해야 할 약물 정보입니다.

{drug_info_text}

위 약물 정보 분석을 바탕으로, 약물의 이름을 키(key)로 사용하는 JSON 객체를 생성해 주세요. 다음 세 가지 키를 가져야 합니다.

다른 설명 없이, 오직 아래 명시된 구조의 JSON 형식으로만 출력해 주세요.

{{
  "{drug_name}": {{
    "효능 및 효과": "노인 환자에게 해당하는 효능 및 효과를 간결하게 요약",
    "용법 및 용량": "노인 환자를 위한 용법 및 용량을 명확히 기재. '사용상 주의사항'의 노인 투여 관련 내용을 반드시 참고하여 정리",
    "복약 정보": "노인 환자가 이해하기 쉽도록 복용 시 주의사항, 주요 부작용, 상호작용 등을 종합하여 가독성 높게 정리"
  }}
}}"""
                
                # LLM 호출 (동기화된 접근)
                logging.info(f"[Thread-{thread_id}] Waiting for LLM access for: {drug_name}")
                
                with llm_lock:
                    logging.info(f"[Thread-{thread_id}] Starting LLM processing for: {drug_name}")
                    try:
                        llm = get_llm("gemma")
                        response = llm.create_completion(
                            prompt=prompt,
                            max_tokens=1500,  # 멀티 쓰레드 버전에서는 1500으로 제한
                            temperature=request.temperature,
                            stop=["<|im_end|>", "</s>"]
                        )
                        logging.info(f"[Thread-{thread_id}] LLM processing completed for: {drug_name}, tokens used: {response['usage']['total_tokens']}")
                        
                        # 메모리 정리
                        gc.collect()
                        
                    except Exception as llm_error:
                        logging.error(f"[Thread-{thread_id}] LLM processing failed for: {drug_name} - {str(llm_error)}")
                        raise llm_error
                
                # 응답 처리
                analysis_result = response['choices'][0]['text'].strip()
                
                # 마크다운 문법 제거
                if analysis_result.startswith('```json'):
                    analysis_result = analysis_result[7:]
                elif analysis_result.startswith('```'):
                    analysis_result = analysis_result[3:]
                
                if analysis_result.endswith('```'):
                    analysis_result = analysis_result[:-3]
                
                analysis_result = analysis_result.strip()
                
                processing_time = time.time() - start_time
                logging.info(f"[Thread-{thread_id}] Successfully completed processing for: {drug_name} in {processing_time:.2f}s")
                
                return {
                    "drug_name": drug_name,
                    "analysis_result": analysis_result,
                    "tokens_used": response['usage']['total_tokens'],
                    "processing_time": processing_time,
                    "thread_id": str(thread_id),
                    "success": True,
                    "error": None
                }
                
            except Exception as e:
                processing_time = time.time() - start_time
                logging.error(f"[Thread-{thread_id}] Error processing drug: {drug_item.name} - {str(e)} (took {processing_time:.2f}s)")
                return {
                    "drug_name": drug_item.name,
                    "analysis_result": None,
                    "tokens_used": 0,
                    "processing_time": processing_time,
                    "thread_id": str(thread_id),
                    "success": False,
                    "error": str(e)
                }
        
        # 3. GPU 사용 여부 확인 및 쓰레드 설정
        memory_info = psutil.virtual_memory()
        available_memory_gb = memory_info.available / (1024**3)
        
        # GPU 사용 중인지 확인
        is_gpu_enabled = MAX_GPU_LAYERS > 0 or MAX_GPU_LAYERS == -1
        
        if is_gpu_enabled:
            # GPU 사용 시 단일 쓰레드로 제한 (GPU 메모리 충돌 방지)
            max_workers = 1
            logging.warning(f"GPU mode detected (GPU layers: {MAX_GPU_LAYERS}), using single thread to prevent GPU memory conflicts")
        elif available_memory_gb < 2.0:
            # CPU 모드에서 메모리 부족 시
            max_workers = 1
            logging.warning(f"Low memory detected ({available_memory_gb:.1f}GB available), using single thread")
        else:
            # CPU 모드에서 충분한 메모리가 있는 경우
            max_workers = min(len(request.drug_summary), 2)
        
        logging.info(f"Starting processing with {max_workers} workers for {len(request.drug_summary)} drugs")
        logging.info(f"GPU mode: {'Enabled' if is_gpu_enabled else 'Disabled'}, System memory: {available_memory_gb:.1f}GB available")
        
        
        try:
            with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as executor:
                # 각 약물에 대해 병렬로 처리
                future_to_drug = {
                    executor.submit(process_single_drug, drug_item): drug_item 
                    for drug_item in request.drug_summary
                }
                
                logging.info(f"Submitted {len(future_to_drug)} tasks to thread pool")
                
                # 결과 수집
                individual_results = []
                total_tokens = 0
                combined_json_parts = []
                completed_count = 0
                
                # 타임아웃 설정 (각 약물당 최대 60초)
                timeout_per_drug = 60
                total_timeout = timeout_per_drug * len(request.drug_summary)
                
                for future in concurrent.futures.as_completed(future_to_drug, timeout=total_timeout):
                    try:
                        result = future.result(timeout=timeout_per_drug)
                        completed_count += 1
                
                        logging.info(f"Received result for: {result['drug_name']} ({completed_count}/{len(future_to_drug)} completed)")
                        
                        # IndividualDrugResult 객체 생성
                        individual_result = IndividualDrugResult(
                            drug_name=result["drug_name"],
                            success=result["success"],
                            tokens_used=result["tokens_used"],
                            processing_time=result.get("processing_time", 0),
                            thread_id=result.get("thread_id"),
                            analysis_result=result["analysis_result"] if result["success"] else None,
                            error=result["error"]
                        )
                        individual_results.append(individual_result)
                        
                        total_tokens += result["tokens_used"]
                        
                        if result["success"] and result["analysis_result"]:
                            try:
                                # JSON 파싱해서 내용만 추출
                                parsed_json = json.loads(result["analysis_result"])
                                combined_json_parts.append(parsed_json)
                                logging.info(f"Successfully parsed JSON for: {result['drug_name']}")
                            except json.JSONDecodeError as e:
                                # JSON 파싱 실패 시 원본 텍스트 사용
                                individual_results[-1].error = f"JSON parsing failed: {str(e)}"
                                logging.error(f"JSON parsing failed for: {result['drug_name']} - {str(e)}")
                    
                    except concurrent.futures.TimeoutError:
                        # 타임아웃 처리
                        drug_item = future_to_drug[future]
                        logging.error(f"Timeout processing drug: {drug_item.name}")
                        individual_result = IndividualDrugResult(
                            drug_name=drug_item.name,
                            success=False,
                            tokens_used=0,
                            processing_time=timeout_per_drug,
                            thread_id=None,
                            analysis_result=None,
                            error=f"Processing timeout after {timeout_per_drug}s"
                        )
                        individual_results.append(individual_result)
                        
                    except Exception as e:
                        # 기타 예외 처리
                        drug_item = future_to_drug.get(future, type('obj', (object,), {'name': 'Unknown'})())
                        logging.error(f"Unexpected error processing drug: {drug_item.name} - {str(e)}")
                        individual_result = IndividualDrugResult(
                            drug_name=drug_item.name,
                            success=False,
                            tokens_used=0,
                            processing_time=0,
                            thread_id=None,
                            analysis_result=None,
                            error=f"Unexpected error: {str(e)}"
                        )
                        individual_results.append(individual_result)
                        
        except Exception as executor_error:
            # 쓰레드 풀 실행 중 오류
            logging.error(f"Thread pool execution failed: {str(executor_error)}")
            # 부분적으로라도 처리된 결과가 있다면 반환
            if not individual_results:
                raise HTTPException(status_code=500, detail=f"Thread pool execution failed: {str(executor_error)}")
        
        # 4. 모든 결과를 하나의 JSON으로 합치기
        logging.info(f"Combining {len(combined_json_parts)} JSON results into final response")
        final_combined_result = {}
        for json_part in combined_json_parts:
            if isinstance(json_part, dict):
                final_combined_result.update(json_part)
        
        # 처리 시간 계산
        processing_time = time.time() - start_time
        
        # 성공/실패 통계
        success_count = sum(1 for result in individual_results if result.success)
        failed_count = len(individual_results) - success_count
        
        logging.info(f"Multi-threaded processing completed: {success_count} successful, {failed_count} failed, "
                    f"total time: {processing_time:.2f}s, total tokens: {total_tokens}")
        
        # 메모리 정리
        gc.collect()
        
        # 최종 메모리 상태 확인
        final_memory_info = psutil.virtual_memory()
        logging.info(f"Final memory usage: {final_memory_info.percent}% ({final_memory_info.available / (1024**3):.1f}GB available)")
        
        return DrugInfoAnalysisMultiResponse(
            analysis_result=json.dumps(final_combined_result, ensure_ascii=False, indent=2),
            model_used="Gemma-3-1B",
            total_tokens_used=total_tokens,
            processing_time=round(processing_time, 2),
            thread_count=max_workers,
            success_count=success_count,
            failed_count=failed_count,
            individual_results=individual_results
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"멀티 쓰레드 약물 정보 분석 중 오류 발생: {str(e)}")




# 직접 서비스 함수 호출 헬퍼 함수들
def extract_dosage_number(dosage_str: str) -> float:
    """용량 문자열에서 숫자 부분을 추출합니다."""
    if not dosage_str:
        return 0.0
    pattern = r'([0-9]+(?:\.[0-9]+)?)'
    match = re.search(pattern, dosage_str)
    if match:
        return float(match.group(1))
    return 0.0

def normalize_dosage_unit(dosage_str: str) -> str:
    """용량 단위를 정규화합니다."""
    if not dosage_str:
        return ""
    dosage_lower = dosage_str.lower()
    if any(unit in dosage_lower for unit in ['밀리그람', '밀리그램', '미리그람', 'mg']):
        return "mg"
    elif any(unit in dosage_lower for unit in ['그람', '그램', 'g']):
        return "g"
    elif any(unit in dosage_lower for unit in ['마이크로그람', '마이크로그램', 'mcg', 'μg']):
        return "mcg"
    elif any(unit in dosage_lower for unit in ['ml', 'ml']):
        return "ml"
    return dosage_str

def calculate_dosage_similarity(drug_dosage: str, target_dosage: str) -> float:
    """두 용량 간의 유사도를 계산합니다."""
    if not drug_dosage or not target_dosage:
        return 0.0
    drug_num = extract_dosage_number(drug_dosage)
    target_num = extract_dosage_number(target_dosage)
    drug_unit = normalize_dosage_unit(drug_dosage)
    target_unit = normalize_dosage_unit(target_dosage)
    if drug_unit != target_unit:
        return 0.0
    if drug_num == 0 or target_num == 0:
        return 0.0
    ratio = min(drug_num, target_num) / max(drug_num, target_num)
    return ratio

def search_senior_danger_medicine_direct(medicine_dto):
    """노인 위험 약물 직접 검색"""
    try:
        collection = get_senior_danger_collection()
        
        results = collection.query(
            query_texts=[medicine_dto.품목명],
            n_results=20
        )
        
        if not results['ids'][0]:
            return
        
        filtered_results = []
        threshold = 0.9
        
        for i, distance in enumerate(results['distances'][0]):
            similarity = 1 - distance
            
            if similarity >= threshold:
                metadata = results['metadatas'][0][i]
                item_id = results['ids'][0][i]
                
                dosage_score = 0.0
                if medicine_dto.용량 and metadata.get('용량'):
                    dosage_score = calculate_dosage_similarity(
                        metadata['용량'], medicine_dto.용량
                    )
                
                if medicine_dto.용량:
                    final_score = similarity * 0.7 + dosage_score * 0.3
                else:
                    final_score = similarity
                
                from app.schemas.senior_danger_medicine import SeniorDangerMedicineDto
                medicine_result = SeniorDangerMedicineDto(
                    id=item_id,
                    score=round(final_score, 4),
                    품목명=metadata.get('품목명', ''),
                    상세내용=metadata.get('상세내용', ''),
                    용량=metadata.get('용량', ''),
                    성분명=metadata.get('성분명', ''),
                    성분코드=metadata.get('성분코드', ''),
                    업체명=metadata.get('업체명', ''),
                    공고번호=str(metadata.get('공고번호', '')),
                    급여구분=metadata.get('급여구분', ''),
                    약품상세정보=metadata.get('약품상세정보', '')
                )
                
                filtered_results.append(medicine_result)
        
        if filtered_results:
            filtered_results.sort(key=lambda x: x.score, reverse=True)
            medicine_dto.노인_위험_약물_결과 = filtered_results[0]
                
    except Exception as e:
        print(f"노인 위험 약물 검색 실패: {e}")

def search_senior_danger_ingredients_direct(medicine_dto):
    """노인 위험 성분 직접 검색"""
    try:
        collection = get_senior_danger_ingredient_collection()
        ingredient_results = []
        
        if medicine_dto.상세내용:
            ingredients = [ingredient.strip() for ingredient in medicine_dto.상세내용.split('/')]
            
            for ingredient in ingredients:
                if ingredient:
                    results = collection.query(
                        query_texts=[ingredient],
                        n_results=20
                    )
                    
                    if results['ids'][0]:
                        threshold = 0.9
                        
                        for i, distance in enumerate(results['distances'][0]):
                            similarity = 1 - distance
                            
                            if similarity >= threshold:
                                metadata = results['metadatas'][0][i]
                                item_id = results['ids'][0][i]
                                
                                from app.schemas.senior_danger_ingredient import SeniorDangerIngredientDto
                                ingredient_dto = SeniorDangerIngredientDto(
                                    id=item_id,
                                    score=round(similarity, 4),
                                    DUR성분명=metadata.get('DUR성분명', ''),
                                    DUR성분명영문=metadata.get('DUR성분명영문', ''),
                                    복합제=metadata.get('복합제', ''),
                                    관계성분=metadata.get('관계성분', ''),
                                    금기내용=metadata.get('금기내용', '')
                                )
                                
                                ingredient_results.append(ingredient_dto)
                                break  # 가장 높은 점수 1개만
        
        if ingredient_results:
            medicine_dto.노인_위험_성분_결과 = ingredient_results
            
    except Exception as e:
        print(f"노인 위험 성분 검색 실패: {e}")

def search_medicine_detail_direct(medicine_dto):
    """의약품 상세 정보 직접 검색"""
    try:
        MEDICINE_DETAIL_COLLECTION_NAME = "medicine_detail_info"
        search_collection = get_collection_with_embedding(MEDICINE_DETAIL_COLLECTION_NAME)
        
        results = search_collection.query(
            query_texts=[medicine_dto.품목명],
            n_results=20,
            include=['documents', 'metadatas', 'distances']
        )
        
        if not results['ids'][0]:
            return
        
        filtered_results = []
        threshold = 0.9
        
        for i, distance in enumerate(results['distances'][0]):
            similarity = 1 - distance
            
            if similarity >= threshold:
                metadata = results['metadatas'][0][i]
                item_id = results['ids'][0][i]
                
                dosage_score = 0.0
                if medicine_dto.용량 and metadata.get('함량'):
                    dosage_score = calculate_dosage_similarity(
                        metadata['함량'], medicine_dto.용량
                    )
                
                if medicine_dto.용량:
                    final_score = similarity * 0.7 + dosage_score * 0.3
                else:
                    final_score = similarity
                
                from app.schemas.medicine_detail import MedicineDetailDto
                medicine_detail = MedicineDetailDto(
                    id=item_id,
                    score=round(final_score, 4),
                    품목명=metadata.get('제품명', ''),
                    용량=metadata.get('함량', ''),
                    제품명=metadata.get('제품명', ''),
                    용법및용량=metadata.get('용법및용량', ''),
                    함량=metadata.get('함량', ''),
                    성분=metadata.get('성분', ''),
                    복약정보=metadata.get('복약정보', ''),
                    효능및효과=metadata.get('효능및효과', '')
                )
                
                filtered_results.append(medicine_detail)
        
        if filtered_results:
            filtered_results.sort(key=lambda x: x.score, reverse=True)
            medicine_dto.의약품_상세_정보 = filtered_results[0]
                
    except Exception as e:
        print(f"의약품 상세 정보 검색 실패: {e}")

# 기존 이미지 분석용 헬퍼 함수들 (httpx 사용)
async def search_senior_danger_medicine(client, medicine_dto):
    """노인 위험 약물 검색 (이미지 분석용)"""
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

async def search_senior_danger_ingredients(client, medicine_dto):
    """노인 위험 성분 검색 (이미지 분석용)"""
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

async def search_medicine_detail(client, medicine_dto):
    """의약품 상세 정보 검색 (이미지 분석용)"""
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

