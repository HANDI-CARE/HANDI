import os
import requests
import base64
import json
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from PIL import Image, ImageDraw
import io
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

# 2. FastAPI 앱 생성
app = FastAPI(title="OCR + NER (Ko) API")

# (선택) CORS 허용 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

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
@app.post("/extract_entities")
async def extract_entities(file: UploadFile = File(...)):
    try:
        # 임시 파일로 저장
        with NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp.write(await file.read())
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
        
        # GLiNER 결과를 표준 형태로 변환하고 바운딩박스 매핑
        extracted = []
        for entity in entities:
            entity_text = entity["text"]
            entity_start = entity["start"]
            entity_end = entity["end"]
            
            # 정확한 바운딩박스 찾기를 위한 개선된 로직
            entity_boxes = []
            
            # 방법 1: 엔티티 텍스트가 단일 단어인 경우 정확한 매칭
            exact_matches = [wb for wb in word_boxes if wb['text'].strip() == entity_text.strip()]
            if exact_matches:
                for match in exact_matches:
                    bbox = match['bounding_box']
                    if _is_valid_bbox(bbox):
                        entity_boxes.append(bbox)
            else:
                # 방법 2: 엔티티를 구성하는 개별 단어들 찾기
                entity_words = entity_text.split()
                for entity_word in entity_words:
                    if len(entity_word.strip()) > 0:
                        word_matches = [wb for wb in word_boxes 
                                      if entity_word in wb['text'] or wb['text'] in entity_word]
                        for match in word_matches:
                            bbox = match['bounding_box']
                            if _is_valid_bbox(bbox) and bbox not in entity_boxes:
                                entity_boxes.append(bbox)
            
            # 바운딩박스 병합 및 검증
            merged_box = _merge_bounding_boxes(entity_boxes)
            
            # 유효한 바운딩박스가 있는 경우만 추가
            if merged_box:
                extracted.append({
                    "word": entity_text,
                    "entity": entity["label"],
                    "entity_type": entity["label"],
                    "entity_type_ko": GLINER_LABEL_MAPPING.get(entity["label"], entity["label"]),
                    "score": float(round(entity["score"], 3)),
                    "bounding_box": merged_box
                })
        
        # 중복 제거 및 정렬 (점수 내림차순)
        extracted = sorted(extracted, key=lambda x: x["score"], reverse=True)

        # 엔티티가 인식된 경우에만 응답 반환
        if not extracted:
            return JSONResponse(status_code=204, content={"message": "인식된 개체명이 없습니다."})

        return {
            "entities": extracted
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

@app.post("/extract_all")
async def extract_all(file: UploadFile = File(...)):
    try:
        # 임시 파일로 저장
        with NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp.write(await file.read())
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
        
        # GLiNER 결과를 표준 형태로 변환하고 바운딩박스 매핑 (entities)
        extracted_entities = []
        entity_texts = set()
        
        for entity in entities:
            entity_text = entity["text"]
            entity_texts.add(entity_text)
            entity_start = entity["start"]
            entity_end = entity["end"]
            
            # 정확한 바운딩박스 찾기를 위한 개선된 로직
            entity_boxes = []
            
            # 방법 1: 엔티티 텍스트가 단일 단어인 경우 정확한 매칭
            exact_matches = [wb for wb in word_boxes if wb['text'].strip() == entity_text.strip()]
            if exact_matches:
                for match in exact_matches:
                    bbox = match['bounding_box']
                    if _is_valid_bbox(bbox):
                        entity_boxes.append(bbox)
            else:
                # 방법 2: 엔티티를 구성하는 개별 단어들 찾기
                entity_words = entity_text.split()
                for entity_word in entity_words:
                    if len(entity_word.strip()) > 0:
                        word_matches = [wb for wb in word_boxes 
                                      if entity_word in wb['text'] or wb['text'] in entity_word]
                        for match in word_matches:
                            bbox = match['bounding_box']
                            if _is_valid_bbox(bbox) and bbox not in entity_boxes:
                                entity_boxes.append(bbox)
            
            # 바운딩박스 병합 및 검증
            merged_box = _merge_bounding_boxes(entity_boxes)
            
            # 유효한 바운딩박스가 있는 경우만 추가
            if merged_box:
                extracted_entities.append({
                    "word": entity_text,
                    "entity": entity["label"],
                    "entity_type": entity["label"],
                    "entity_type_ko": GLINER_LABEL_MAPPING.get(entity["label"], entity["label"]),
                    "score": float(round(entity["score"], 3)),
                    "bounding_box": merged_box
                })
        
        # 엔티티가 아닌 단어들 처리 (1글자 제외)
        filtered_word_boxes = []
        for word_box in word_boxes:
            word_text = word_box['text']
            
            # 1글자이면서 엔티티가 아닌 경우 제외
            if len(word_text) == 1 and word_text not in entity_texts:
                continue
                
            # 엔티티가 아닌 경우만 추가
            if word_text not in entity_texts:
                filtered_word_boxes.append({
                    "text": word_text,
                    "bounding_box": word_box['bounding_box']
                })
        
        return {
            "entities": extracted_entities,
            "word_boxes": filtered_word_boxes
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

@app.post("/mask_image")
async def mask_image(file: UploadFile = File(...), mask_data: str = Form(...)):
    try:
        # 이미지 파일 읽기
        image_content = await file.read()
        image = Image.open(io.BytesIO(image_content))
        
        # RGB 모드로 변환 (RGBA나 다른 모드일 경우)
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # 마스킹 데이터 파싱
        try:
            mask_data_obj = json.loads(mask_data)
        except json.JSONDecodeError:
            return JSONResponse(status_code=400, content={"error": "잘못된 JSON 형식입니다."})
        
        # targets 배열 추출
        if 'targets' not in mask_data_obj:
            return JSONResponse(status_code=400, content={"error": "targets 키가 없습니다."})
            
        targets = mask_data_obj['targets']
        
        # 이미지에 마스킹 적용
        draw = ImageDraw.Draw(image)
        image_width, image_height = image.size
        
        masked_count = 0
        for target in targets:
            if 'bounding_box' in target and target['bounding_box']:
                bbox = target['bounding_box']
                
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
                    # 검정색 사각형으로 마스킹 (정확한 좌표 사용)
                    draw.rectangle([(x1, y1), (x2, y2)], fill='black')
                    masked_count += 1
        
        print(f"마스킹된 영역 수: {masked_count}")
        
        # 마스킹된 이미지를 바이트로 변환
        img_buffer = io.BytesIO()
        image.save(img_buffer, format='JPEG', quality=95)
        img_buffer.seek(0)
        
        # 이미지 응답 반환
        return StreamingResponse(
            io.BytesIO(img_buffer.getvalue()),
            media_type="image/jpeg",
            headers={"Content-Disposition": "attachment; filename=masked_image.jpg"}
        )
        
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": f"이미지 마스킹 중 오류 발생: {str(e)}"})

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

@app.post("/new_extract_all")
async def new_extract_all(file: UploadFile = File(...)):
    """
    새로운 바운딩박스 계산 방식
    전체 word_boxes를 반환하되, entity에 속하는 데이터는 entity 속성 추가
    """
    try:
        # 임시 파일로 저장
        with NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp.write(await file.read())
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
                    "word": entity_match["word"],
                    "entity": entity_match["entity"],
                    "entity_type": entity_match["entity_type"],
                    "entity_type_ko": entity_match["entity_type_ko"],
                    "score": entity_match["score"]
                })
            else:
                # entity에 속하지 않는 경우 기본 형태
                enriched_word_boxes.append({
                    "text": word_text,
                    "bounding_box": word_box['bounding_box']
                })
        
        return {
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

@app.post("/new_extract_entities")
async def new_extract_entities(file: UploadFile = File(...)):
    """
    새로운 바운딩박스 계산 방식
    entity에 속하는 word_boxes 데이터만 반환
    """
    try:
        # 임시 파일로 저장
        with NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp.write(await file.read())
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
                    "word": entity_match["word"],
                    "entity": entity_match["entity"],
                    "entity_type": entity_match["entity_type"],
                    "entity_type_ko": entity_match["entity_type_ko"],
                    "score": entity_match["score"]
                })
        
        return {
            "entities": entity_word_boxes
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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
