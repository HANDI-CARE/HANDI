"""
OCR 및 약물 탐지 관련 유틸리티 함수들
"""
import re
from typing import Dict, Any, Optional, Tuple
from google.cloud import vision
from app.core.config import GOOGLE_VISION_API_KEY, DRUG_DETECTION_THRESHOLD
from app.schemas.drug import DrugInfo

def perform_ocr_with_google_vision(image_content: bytes) -> str:
    """
    Google Vision API를 사용하여 이미지에서 텍스트를 추출합니다.
    """
    try:
        # Google Vision API 키가 파일 경로인지 확인
        if GOOGLE_VISION_API_KEY and GOOGLE_VISION_API_KEY.endswith('.json'):
            # 서비스 계정 키 파일 사용
            client = vision.ImageAnnotatorClient.from_service_account_json(GOOGLE_VISION_API_KEY)
        else:
            # API 키 사용 (환경 변수 설정 필요)
            client = vision.ImageAnnotatorClient()

        image = vision.Image(content=image_content)
        response = client.text_detection(image=image)
        texts = response.text_annotations

        if response.error.message:
            raise Exception(f'Google Vision API 오류: {response.error.message}')

        if texts:
            return texts[0].description  # 전체 텍스트 반환
        else:
            return ""
    
    except Exception as e:
        raise Exception(f"OCR 처리 중 오류 발생: {str(e)}")

def extract_dosage_info(word: str) -> Tuple[str, str]:
    """단어에서 용량 정보를 추출합니다."""
    dosage_pattern = r'(\d+(?:\.\d+)?(?:/\d+(?:\.\d+)?)?)\s*(mg|밀리그람|밀리그램|g|그람|그램|mcg|μg|ml|mL|ML|IU|iu)'
    
    match = re.search(dosage_pattern, word, re.IGNORECASE)
    if match:
        dosage_value = match.group(1)
        dosage_unit = match.group(2)
        
        # 용량 부분을 제거한 나머지 약품명
        drug_name = re.sub(dosage_pattern, '', word, flags=re.IGNORECASE).strip()
        
        return drug_name, f"{dosage_value}{dosage_unit}"
    
    return word, ""

def normalize_dosage(dosage_str: str) -> str:
    """용량 문자열을 정규화합니다."""
    if not dosage_str:
        return ""
    
    # 한글 단위를 영문으로 변환
    dosage_str = dosage_str.replace('밀리그람', 'mg').replace('밀리그램', 'mg')
    dosage_str = dosage_str.replace('그람', 'g').replace('그램', 'g')
    dosage_str = dosage_str.replace('마이크로그람', 'mcg').replace('마이크로그램', 'mcg')
    
    # 공백 제거 및 소문자 변환
    dosage_str = re.sub(r'\s+', '', dosage_str).lower()
    
    return dosage_str

def search_drug_by_word(word: str, collection) -> Optional[DrugInfo]:
    """단일 단어로 약물을 검색합니다."""
    try:
        results = collection.query(
            query_texts=[word],
            n_results=5,
            include=['documents', 'metadatas', 'distances']
        )
        
        if results['ids'] and len(results['ids'][0]) > 0:
            # 가장 유사한 결과 반환
            best_idx = 0
            distance = results['distances'][0][best_idx]
            similarity_score = 1 - distance  # 거리를 유사도로 변환
            
            if similarity_score >= DRUG_DETECTION_THRESHOLD:
                metadata = results['metadatas'][0][best_idx]
                
                return DrugInfo(
                    id=results['ids'][0][best_idx],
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
        
        return None
        
    except Exception as e:
        print(f"약물 검색 중 오류 발생: {e}")
        return None

def search_with_dosage_matching(drug_name: str, target_dosage: str, collection) -> Optional[DrugInfo]:
    """약물명과 용량을 함께 고려하여 검색합니다."""
    try:
        results = collection.query(
            query_texts=[drug_name],
            n_results=10,
            include=['documents', 'metadatas', 'distances']
        )
        
        if not results['ids'] or len(results['ids'][0]) == 0:
            return None
        
        normalized_target = normalize_dosage(target_dosage)
        best_match = None
        best_score = 0.0
        
        for i in range(len(results['ids'][0])):
            distance = results['distances'][0][i]
            base_similarity = 1 - distance
            
            if base_similarity < DRUG_DETECTION_THRESHOLD * 0.8:  # 기본 임계값보다 낮춰서 더 많은 후보 고려
                continue
            
            metadata = results['metadatas'][0][i]
            candidate_dosage = metadata.get('용량', '')
            normalized_candidate = normalize_dosage(candidate_dosage)
            
            # 용량 매칭 점수 계산
            dosage_score = calculate_dosage_similarity(normalized_target, normalized_candidate)
            
            # 최종 점수 = 이름 유사도 (70%) + 용량 매칭 (30%)
            final_score = base_similarity * 0.7 + dosage_score * 0.3
            
            if final_score > best_score and final_score >= DRUG_DETECTION_THRESHOLD:
                best_score = final_score
                best_match = DrugInfo(
                    id=results['ids'][0][i],
                    score=round(final_score, 4),
                    품목명=metadata.get('품목명', ''),
                    상세내용=metadata.get('상세내용', ''),
                    용량=metadata.get('용량', ''),
                    원본품목명=metadata.get('원본품목명', ''),
                    업소명=metadata.get('업소명', ''),
                    성상=metadata.get('성상', ''),
                    의약품제형=metadata.get('의약품제형', ''),
                    metadata=metadata
                )
        
        return best_match
        
    except Exception as e:
        print(f"용량 매칭 검색 중 오류 발생: {e}")
        return None

def calculate_dosage_similarity(target: str, candidate: str) -> float:
    """두 용량 문자열 간의 유사도를 계산합니다."""
    if not target or not candidate:
        return 0.0
    
    if target == candidate:
        return 1.0
    
    # 숫자 부분만 추출하여 비교
    target_nums = re.findall(r'\d+(?:\.\d+)?', target)
    candidate_nums = re.findall(r'\d+(?:\.\d+)?', candidate)
    
    if target_nums and candidate_nums:
        try:
            target_val = float(target_nums[0])
            candidate_val = float(candidate_nums[0])
            
            # 수치적 유사도 계산 (차이가 작을수록 높은 점수)
            if target_val == candidate_val:
                return 1.0
            elif abs(target_val - candidate_val) / max(target_val, candidate_val) < 0.1:  # 10% 이내 차이
                return 0.8
            elif abs(target_val - candidate_val) / max(target_val, candidate_val) < 0.2:  # 20% 이내 차이
                return 0.6
            else:
                return 0.3
        except ValueError:
            pass
    
    # 문자열 유사도로 대체
    if len(target) == 0 or len(candidate) == 0:
        return 0.0
    
    common_chars = set(target) & set(candidate)
    return len(common_chars) / max(len(set(target)), len(set(candidate)))

def detect_drugs_from_ocr_text(ocr_text: str, collection) -> Dict[str, Any]:
    """OCR 텍스트에서 약물을 탐지합니다."""
    if not ocr_text.strip():
        return {
            "detected_drugs": [],
            "total_detected": 0,
            "best_match": None,
            "detection_summary": "OCR 텍스트가 비어있습니다."
        }
    
    # 텍스트를 단어로 분할 (공백, 줄바꿈, 특수문자로 구분)
    words = re.findall(r'[가-힣a-zA-Z0-9]+', ocr_text)
    
    detected_drugs = []
    processed_words = set()  # 중복 처리 방지
    
    for word in words:
        if len(word) < 2 or word in processed_words:  # 너무 짧은 단어 제외
            continue
        
        processed_words.add(word)
        
        # 1. 용량 정보가 포함된 경우 분리하여 검색
        drug_name, dosage = extract_dosage_info(word)
        
        if dosage:  # 용량 정보가 있는 경우
            matched_drug = search_with_dosage_matching(drug_name, dosage, collection)
        else:  # 용량 정보가 없는 경우
            matched_drug = search_drug_by_word(word, collection)
        
        if matched_drug:
            # 중복 제거 (같은 ID의 약물이 이미 있는지 확인)
            if not any(drug.id == matched_drug.id for drug in detected_drugs):
                detected_drugs.append(matched_drug)
    
    # 점수순으로 정렬
    detected_drugs.sort(key=lambda x: x.score, reverse=True)
    
    # 최고 점수 약물
    best_match = detected_drugs[0] if detected_drugs else None
    
    # 요약 생성
    if detected_drugs:
        drug_names = [drug.품목명 or drug.id for drug in detected_drugs[:3]]  # 상위 3개만
        summary = f"총 {len(detected_drugs)}개 약물 탐지: " + ", ".join(drug_names)
        if len(detected_drugs) > 3:
            summary += f" 외 {len(detected_drugs) - 3}개"
    else:
        summary = "약물이 탐지되지 않았습니다."
    
    return {
        "detected_drugs": detected_drugs,
        "total_detected": len(detected_drugs),
        "best_match": best_match,
        "detection_summary": summary
    }