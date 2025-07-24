# Drug Detector AI

약물 이미지 및 정보 검색을 위한 AI 시스템

## 시스템 요구사항

- Python 3.12+
- Docker
- Google Vision API 키 (이미지 OCR용)

## 1. 초기 환경 설정

### 방법 1: Conda 환경 (권장)

```bash
# 1. Conda 환경 생성 및 활성화
conda env create -f environment.yml
conda activate drug-detector

# 2. 환경이 제대로 설치되었는지 확인
python --version  # Python 3.12.x 확인
pip show chromadb sentence-transformers fastapi
```

### 방법 2: pip 환경

```bash
# 1. Python 가상환경 생성 (선택사항)
python -m venv drug-detector-env
source drug-detector-env/bin/activate  # Linux/Mac
# 또는
drug-detector-env\Scripts\activate  # Windows

# 2. 패키지 설치
pip install -r requirements.txt

# 3. 설치 확인
python -c "import chromadb, sentence_transformers, fastapi; print('All packages installed successfully')"
```

## 2. 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하고 다음 내용을 추가:

```env
# ChromaDB 설정
CHROMADB_HOST=localhost
CHROMADB_PORT=8000
CHROMADB_COLLECTION_NAME=drug_information
EMBEDDING_MODEL_NAME=upskyy/bge-m3-korean

# Google Vision API (OCR 기능용)
GOOGLE_VISION_API_KEY=your_google_vision_api_key_here

# 약품 탐지 임계값
DRUG_DETECTION_THRESHOLD=0.7
```

### Google Vision API 키 설정 방법

1. **API 키 방식** (권장):
   ```env
   GOOGLE_VISION_API_KEY=AIzaSyC-your-actual-api-key-here
   ```

2. **서비스 계정 JSON 파일 방식**:
   ```env
   GOOGLE_VISION_API_KEY=/path/to/your/service-account.json
   ```

## 3. ChromaDB 설치 및 실행

### ChromaDB 컨테이너 실행

```bash
# ChromaDB를 8000:8000 포트로 실행
docker run -d --rm --name chromadb -p 8000:8000 \
  -v ./chroma_db_path:/chroma/chroma \
  -e IS_PERSISTENT=TRUE \
  -e ANONYMIZED_TELEMETRY=TRUE \
  chromadb/chroma:latest
```

### ChromaDB 연결 테스트

```bash
# 연결 상태 확인
python -c "import chromadb; client = chromadb.HttpClient(host='localhost', port=8000); print('ChromaDB connection successful')"
```

## 4. 데이터 입력 과정

### 4.1 약물 데이터 파일 준비

- `drugInfo.csv` 파일이 프로젝트 루트에 있어야 함
- CSV 파일 형식: 품목명, 업소명, 성상, 의약품제형 등의 컬럼 포함

### 4.2 ChromaDB에 데이터 삽입

```bash
# 전체 데이터 삽입 (약 26,000개 데이터, 시간이 오래 걸림)
python drug_ingestor.py
```

**데이터 삽입 과정:**

1. **CSV 파일 로딩**: `drugInfo.csv` 파일을 읽어옴
2. **데이터 전처리**: 
   - 품목명에서 용량 정보 추출 및 파싱
   - 불필요한 특수문자 및 공백 제거
   - 메타데이터 구조화
3. **임베딩 생성**: 
   - `upskyy/bge-m3-korean` 모델 사용
   - 품목명을 벡터로 변환
4. **배치 삽입**: 
   - 500개씩 배치 처리로 효율적 삽입
   - 메모리 사용량 최적화

### 4.3 데이터 삽입 확인

```bash
# 삽입된 데이터 개수 확인
python -c "
import chromadb
client = chromadb.HttpClient(host='localhost', port=8000)
collection = client.get_collection('drug_information')
print(f'총 {collection.count()}개 데이터 삽입 완료')
"
```

## 5. FastAPI 서버 실행

```bash
# FastAPI 서버를 9090 포트에서 실행
python fastapi_app.py
```

### 서버 실행 후 접속 가능한 URL

- **웹 인터페이스**: http://localhost:9090
- **Swagger UI**: http://localhost:9090/docs
- **API 문서**: http://localhost:9090/redoc

## 6. API 엔드포인트

### 1. 약품 정보 검색
- **URL**: `POST /search`
- **설명**: 품목명을 기반으로 유사도가 높은 약제 정보 5개를 검색
- **파라미터**: 
  ```json
  {
    "query": "타이레놀",
    "limit": 5
  }
  ```

### 2. 데이터 개수 조회
- **URL**: `GET /count`
- **설명**: ChromaDB 의약품 테이블의 전체 데이터 개수를 반환

### 3. 헬스체크
- **URL**: `GET /healthcheck`
- **설명**: ChromaDB 연결 상태와 컬렉션 존재 여부를 확인

### 4. 이미지 약품 탐지
- **URL**: `POST /detect-drug-from-image`
- **설명**: 이미지를 업로드하여 Google Vision API로 OCR을 수행하고, 추출된 텍스트에서 약품명을 탐지
- **파라미터**: multipart/form-data로 이미지 파일 업로드

## 7. 포트 설정

- **ChromaDB**: 8000번 포트
- **FastAPI**: 9090번 포트
- **PostgreSQL**: 5432번 포트 (기존 프로젝트)
- **Redis**: 6379번 포트 (기존 프로젝트)

## 8. 주요 기능

### 8.1 약품 정보 검색
- 한국어 임베딩 모델을 사용한 의미적 유사도 검색
- 코사인 유사도 기반 벡터 검색
- 품목명, 용량, 업소명 등 상세 정보 제공

### 8.2 이미지 OCR 및 약품 탐지
- Google Vision API를 통한 텍스트 추출
- 추출된 텍스트에서 약품명 자동 탐지
- 용량 정보 매칭을 통한 정확도 향상
- 임계값 기반 약품 후보 필터링

### 8.3 웹 인터페이스
- 직관적인 이미지 업로드 인터페이스
- 실시간 약품 탐지 결과 표시
- 약품 정보 상세 보기

## 9. 문제 해결

### 9.1 ChromaDB 연결 오류

```bash
# ChromaDB 컨테이너 상태 확인
docker ps

# ChromaDB 재시작
docker stop chromadb
docker run -d --rm --name chromadb -p 8000:8000 \
  -v ./chroma_db_path:/chroma/chroma \
  -e IS_PERSISTENT=TRUE \
  -e ANONYMIZED_TELEMETRY=TRUE \
  chromadb/chroma:latest

# 로그 확인
docker logs chromadb
```

### 9.2 패키지 설치 오류

```bash
# pip 업그레이드
pip install --upgrade pip

# 개별 패키지 재설치
pip install --force-reinstall chromadb sentence-transformers

# Conda 환경 재생성
conda env remove -n drug-detector
conda env create -f environment.yml
```

### 9.3 Google Vision API 오류

```bash
# API 키 확인
echo $GOOGLE_VISION_API_KEY

# API 키 유효성 테스트
curl -X POST \
  "https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"requests":[{"image":{"content":"base64-encoded-image"},"features":[{"type":"TEXT_DETECTION"}]}]}'
```

### 9.4 임베딩 모델 다운로드 오류

```bash
# 수동으로 모델 다운로드
python -c "
from sentence_transformers import SentenceTransformer
model = SentenceTransformer('upskyy/bge-m3-korean')
print('Model downloaded successfully')
"
```

## 10. 성능 최적화

### 10.1 데이터 삽입 최적화
- 배치 크기: 500개 (메모리와 성능의 균형)
- 병렬 처리: 임베딩 생성 시 배치 처리
- 메모리 관리: 대용량 데이터 처리 시 청크 단위 처리

### 10.2 검색 성능 최적화
- 벡터 인덱싱: ChromaDB 자동 인덱싱 활용
- 캐싱: 자주 검색되는 약품 정보 캐싱
- 임계값 조정: `DRUG_DETECTION_THRESHOLD` 값으로 정확도 조절

## 11. 참고사항

- `drugInfo.csv` 파일이 프로젝트 루트에 있어야 함
- 한국어 임베딩 모델 `upskyy/bge-m3-korean` 사용 (최초 실행 시 자동 다운로드)
- ChromaDB는 코사인 유사도를 사용하여 벡터 검색 수행
- 이미지 파일 크기 제한: 최대 10MB
- 지원 이미지 형식: JPG, PNG, GIF 등

## 12. 개발자 정보

- 프로젝트: S13P11A306 Drug Detector
- 브랜치: S13P11A306-111
- 주요 파일:
  - `fastapi_app.py`: FastAPI 서버 메인 파일
  - `drug_ingestor.py`: ChromaDB 데이터 삽입 스크립트
  - `drugInfo.csv`: 약품 정보 데이터