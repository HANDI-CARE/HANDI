"""
GMS (SSAFY) LLM API 관련 엔드포인트들
"""
import time
import json
import httpx
from fastapi import APIRouter, HTTPException
from app.schemas.llm import (
    DrugInfoAnalysisRequest, DrugInfoAnalysisResponse
)
from app.services.senior_danger_service import get_senior_danger_collection, get_senior_danger_ingredient_collection
from app.services.chromadb_service import get_collection_with_embedding
from app.core.config.config import (
    GMS_KEY, GMS_API_URL
)

router = APIRouter()

@router.post("/drug-info-analysis-gms", response_model=DrugInfoAnalysisResponse, tags=["🌐 GMS LLM"])
async def analyze_drug_info_gms(
    request: DrugInfoAnalysisRequest
):
    """
    약품 목록을 받아 GMS API를 사용하여 노인 환자를 위한 정보를 생성합니다.
    
    **기능:**
    - 약품명과 용량 또는 함량 배열을 받아 처리
    - 각 약물에 대해 모든 관련 정보 수집 (노인 위험 약물, 성분, 상세 정보)
    - 각 약물별 노인 환자 관점에서 핵심 정보 요약
    - 효능 및 효과, 용법 및 용량, 복약 정보를 구조화된 JSON으로 반환
    - **GMS API(GPT-4o-mini) 사용으로 더 정확하고 자연스러운 응답 생성**
    
    **처리 과정:**
    1. 약품명과 용량으로 데이터베이스 검색
    2. 노인 위험 약물/성분 검색
    3. 의약품 상세 정보 검색
    4. GMS API를 통한 노인 환자 맞춤 정보 생성
    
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
        
        # 2. GMS_KEY 검증
        if not GMS_KEY:
            raise HTTPException(status_code=500, detail="GMS API 키가 설정되지 않았습니다")
        
        # 3. 약품별 정보 수집 (기존 로직과 동일)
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
        
        # 4. GMS API용 프롬프트 생성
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
        
        # 5. GMS API 호출용 메시지 구성
        system_message = {
            "role": "developer",
            "content": "당신은 시니어 환자를 전문으로 하는 약사 또는 의약품 정보 전문가입니다. 주어진 의약품의 허가 정보 텍스트를 분석하여, 각 약물별로 노인 환자의 관점에서 핵심 정보를 요약하고 재구성하는 것이 당신의 임무입니다. 답변은 반드시 제공된 텍스트 내용에만 근거해야 하며, 의학적으로 정확하고 이해하기 쉽게 작성되어야 합니다. 특히 '사용상의 주의사항' 항목에 있는 노인 관련 내용을 주의 깊게 살펴보고 답변에 반영하세요."
        }
        
        user_message = {
            "role": "user",
            "content": f"""아래는 분석해야 할 약물 정보입니다.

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
        }
        
        # 6. GMS API 호출
        gms_payload = {
            "model": "gpt-4o-mini",
            "messages": [system_message, user_message],
            "max_tokens": request.max_tokens,
            "temperature": request.temperature
        }
        
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {GMS_KEY}"
        }
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                GMS_API_URL,
                json=gms_payload,
                headers=headers
            )
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"GMS API 호출 실패: {response.text}"
                )
            
            gms_response = response.json()
        
        # 7. 응답 처리
        if 'choices' not in gms_response or not gms_response['choices']:
            raise HTTPException(status_code=500, detail="GMS API 응답에 결과가 없습니다")
        
        analysis_result = gms_response['choices'][0]['message']['content'].strip()
        
        # 마크다운 문법 제거 (```json, ```, ```등)
        if analysis_result.startswith('```json'):
            analysis_result = analysis_result[7:]  # ```json 제거
        elif analysis_result.startswith('```'):
            analysis_result = analysis_result[3:]   # ``` 제거
        
        if analysis_result.endswith('```'):
            analysis_result = analysis_result[:-3]  # 끝의 ``` 제거
        
        analysis_result = analysis_result.strip()  # 앞뒤 공백 제거
        
        # 처리 시간 계산
        processing_time = time.time() - start_time
        
        # 토큰 사용량 (GMS 응답에서 추출)
        tokens_used = gms_response.get('usage', {}).get('total_tokens', 0)
        
        return DrugInfoAnalysisResponse(
            analysis_result=analysis_result,
            model_used="GPT-4o-mini (via GMS)",
            tokens_used=tokens_used,
            processing_time=round(processing_time, 2)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"GMS 약물 정보 분석 중 오류 발생: {str(e)}")


# 직접 서비스 함수 호출 헬퍼 함수들 (gemma_router에서 복사)
import re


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