# PharmGuard AI

약품 및 문서 관리를 위한 통합 AI 시스템 (Pharmacy + Guard)

노인 위험 약물 검색, 문서 마스킹 및 AI 기반 약물 분석 서비스

## 시스템 요구사항

- Python 3.12+
- Docker
- Google Vision API 키 (이미지 OCR용)
- MinIO 서버 (문서 마스킹용 파일 스토리지)
- CUDA 지원 GPU (선택사항, PyTorch 가속용)

## 1. 초기 환경 설정 - pip 환경

```bash
# 1. Python 가상환경 생성 (선택사항)
python -m venv pharm-guard-env
source pharm-guard-env/bin/activate  # Linux/Mac
# 또는
pharm-guard-env\Scripts\activate  # Windows

# 2. 기본 패키지 설치 (CPU 버전)
pip install -r requirements.txt

# 3. GPU 지원 PyTorch 설치 (선택사항)
# CUDA 11.8:
pip install torch==2.6.0 torchvision==0.21.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu118
# CUDA 12.4:
pip install torch==2.6.0 torchvision==0.21.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124
# CUDA 12.6:
pip install torch==2.6.0 torchvision==0.21.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu126

# 4. 설치 확인
python -c "import chromadb, sentence_transformers, fastapi, gliner, minio, cryptography; print('All packages installed successfully')"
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

# 문서 마스킹용 암호화 키 (선택사항)
ENCRYPTION_KEY=your_32_byte_encryption_key_here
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

## 3. 외부 서비스 설치 및 실행

### ChromaDB 컨테이너 실행

```bash
# ChromaDB를 8000:8000 포트로 실행
docker run -d --rm --name chromadb -p 8000:8000 -v ./chroma_db_path:/chroma/chroma -e IS_PERSISTENT=TRUE -e ANONYMIZED_TELEMETRY=TRUE chromadb/chroma:latest
```

### MinIO 컨테이너 실행 (문서 마스킹용)

```bash
# MinIO를 9000:9000 포트로 실행
docker run -d --rm --name minio-db -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=handi \
  -e MINIO_ROOT_PASSWORD=handi123 \
  -v ./minio_data:/data \
  minio/minio server /data --console-address ":9001"

# 또는 Docker Compose 사용 (권장)
# docker-compose.yml에서 minio 서비스 실행

# MinIO 버킷 생성 (선택사항)
# MinIO 콘솔: http://localhost:9001 (handi/handi123)
```

### ChromaDB 연결 테스트

```bash
# 연결 상태 확인
python -c "import chromadb; client = chromadb.HttpClient(host='localhost', port=8000); print('ChromaDB connection successful')"
```

## 4. 데이터 입력 과정

### 4.1 자동 설정 (권장)

```bash
# Windows
cd vector-db
setup_chromadb.bat

# Linux/Mac
cd vector-db
chmod +x setup_chromadb.sh
./setup_chromadb.sh
```

### 4.2 수동 데이터 입력

#### 의약품 통합 정보 데이터 
- `medicine_total_info.csv` 파일이 `vector_db/` 디렉토리에 있어야 함

```bash
# 의약품 통합 정보 데이터 삽입 (약 25,000개 데이터)
python vector-db/medicine_total_info_ingestor.py
```

#### 의약품 상세 정보 데이터
- `medicine_detail_info.csv` 파일이 `vector_db/` 디렉토리에 있어야 함

```bash
# 의약품 상세 정보 데이터 삽입
python vector-db/medicine_detail_info_ingestor.py
```

#### 노인 위험 약물 데이터
- `senior_danger_medicine.csv` 파일이 `vector_db/` 디렉토리에 있어야 함

```bash
# 노인 위험 약물 데이터 삽입 (593건)
python vector-db/senior_danger_medicine_ingestor.py
```

#### 노인 위험 성분 데이터
- `senior_danger_ingredient.csv` 파일이 `vector_db/` 디렉토리에 있어야 함

```bash
# 노인 위험 성분 데이터 삽입 (105건)
python vector-db/senior_danger_ingredient_ingestor.py
```

**데이터 삽입 과정:**

1. **CSV 파일 로딩**: CSV 파일들을 읽어옴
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
# 의약품 통합 정보 데이터 개수 확인
python -c "
import chromadb
client = chromadb.HttpClient(host='localhost', port=8000)
collection = client.get_collection('medicine_total_info')
print(f'의약품 통합 정보: {collection.count()}개 데이터')
"

# 의약품 상세 정보 데이터 개수 확인
python -c "
import chromadb
client = chromadb.HttpClient(host='localhost', port=8000)
collection = client.get_collection('medicine_detail_info')
print(f'의약품 상세 정보: {collection.count()}개 데이터')
"

# 노인 위험 약물 데이터 개수 확인
python -c "
import chromadb
client = chromadb.HttpClient(host='localhost', port=8000)
collection = client.get_collection('senior_danger_medicine')
print(f'노인 위험 약물: {collection.count()}개 데이터')
"

# 노인 위험 성분 데이터 개수 확인
python -c "
import chromadb
client = chromadb.HttpClient(host='localhost', port=8000)
collection = client.get_collection('senior_danger_ingredient')
print(f'노인 위험 성분: {collection.count()}개 데이터')
"
```

## 5. FastAPI 서버 실행

### 방법 1: 메인 서버 실행
```bash
# 새로운 구조의 FastAPI 서버 실행 (9090 포트)
python -m app.main
```

### 방법 2: 연구용 서버 실행 (선택사항)
```bash
# 연구용 데모 서버 실행
python app/research/demo_app.py
```

### 서버 실행 후 접속 가능한 URL

- **웹 인터페이스**: http://localhost:9090
- **Swagger UI**: http://localhost:9090/docs
- **API 문서**: http://localhost:9090/redoc


## 6. 데이터 출처 및 정보

### 1. medicine_detail_info.csv (의약품 상세 정보)
- **출처**: [약학정보원](https://www.health.kr/main.asp)
- **제공기관**: 식품의약품안전처
- **내용**: 약품별 효능 및 주의사항, 복약 지도 데이터
- **특징**: 공공데이터로 제공되는 의약품 상세 정보

### 2. medicine_total_info.csv (의약품 통합 정보)
- **출처**: [의약품 안전나라](https://nedrug.mfds.go.kr/pbp/CCBGA01/getItem?limit=10&totalPages=8&page=2&&openDataInfoSeq=11)
- **제공기관**: 대한민국 공식 전자정부 누리집 의약품통합정보시스템
- **데이터 세트**: 공공데이터 공개 → 의약품 낱알식별
- **규모**: 약 25,000건의 의약품 통합 데이터

### 3. senior_danger_medicine.csv (노인 위험 약물)
- **출처**: [의약품 안전나라](https://nedrug.mfds.go.kr/pbp/CCBGA01/getItem?limit=10&totalPages=8&page=1&&openDataInfoSeq=1)
- **제공기관**: 대한민국 공식 전자정부 누리집 의약품통합정보시스템
- **데이터 세트**: 공공데이터 공개 → DUR유형별 성분 현황 → 노인주의
- **규모**: 593건의 노인 주의 약물 데이터

### 4. senior_danger_ingredient.csv (노인 위험 성분)
- **출처**: [의약품 안전나라](https://nedrug.mfds.go.kr/pbp/CCBGA01/getItem?limit=10&totalPages=8&page=1&&openDataInfoSeq=2)
- **제공기관**: 대한민국 공식 전자정부 누리집 의약품통합정보시스템
- **데이터 세트**: 공공데이터 공개 → DUR유형별 품목 현황 → 노인주의
- **규모**: 약 105건의 노인 주의 의약 성분 데이터


## 사용 가능한 모델
- **Gemma-3-1B**: 범용 대화 및 약물 분석 (Q4_K_M 양자화)
- **GLiNER-ko**: 한국어 개체명 인식 모델 (lighthouse/mdeberta-v3-base-kor-further 기반)
  - 인명 (PERSON), 지명 (LOCATION), 기관명 (ORGANIZATION) 등 15개 카테고리 지원
  - 민감한 정보 자동 탐지 및 마스킹 처리


## 7. 주요 기능

### 7.1 약품 정보 검색
- 한국어 임베딩 모델을 사용한 의미적 유사도 검색
- 코사인 유사도 기반 벡터 검색
- 품목명, 용량, 업소명 등 상세 정보 제공

### 7.2 약물 복용 주의사항 분석
- LLM 기반 약물 복용 주의사항 생성
- Gemma/Llama 모델을 활용한 개인화된 분석
- 다중 약물 복용 시 상호작용 검토
- JSON 형태의 구조화된 응답 제공

### 7.3 이미지 OCR 및 약품 탐지
- Google Vision API를 통한 텍스트 추출
- 추출된 텍스트에서 약품명 자동 탐지
- 용량 정보 매칭을 통한 정확도 향상
- 임계값 기반 약품 후보 필터링

### 7.4 AI 채팅 서비스
- Gemma-3-1B 모델을 활용한 자연스러운 대화
- 한국어 및 다국어 지원
- 실시간 스트리밍 응답 제공
- CPU 최적화로 효율적 동작

### 7.5 문서 OCR 및 개체명 인식
- GLiNER-ko 모델을 활용한 한국어 개체명 인식
- 인명, 지명, 기관명, 수량 등 민감한 정보 자동 탐지
- Google Vision API와 연동한 정확한 OCR 처리
- 바운딩박스 정보를 포함한 상세한 위치 정보 제공

### 7.6 문서 마스킹 및 보안
- 탐지된 민감한 정보를 자동으로 검정색 마스킹
- 암호화된 URL 토큰으로 안전한 파일 접근 (24시간 만료)
- MinIO 기반 분리된 스토리지 관리 (임시/마스킹 버킷)
- 처리 완료 후 임시 파일 자동 삭제

### 7.7 웹 인터페이스
- 직관적인 이미지 업로드 인터페이스
- 실시간 약품 탐지 결과 표시
- 약품 정보 상세 보기
- Swagger UI를 통한 API 문서화


## 9. 성능 최적화

### 9.1 데이터 삽입 최적화
- 배치 크기: 500개 (메모리와 성능의 균형)
- 병렬 처리: 임베딩 생성 시 배치 처리
- 메모리 관리: 대용량 데이터 처리 시 청크 단위 처리

### 9.2 검색 성능 최적화
- 벡터 인덱싱: ChromaDB 자동 인덱싱 활용
- 캐싱: 자주 검색되는 약품 정보 캐싱
- 임계값 조정: `DRUG_DETECTION_THRESHOLD` 값으로 정확도 조절

## 10. 참고사항

- 다음 CSV 파일들이 `vector_db/` 디렉토리에 있어야 함:
  - `medicine_total_info.csv` (의약품 통합 정보, 25,000건)
  - `medicine_detail_info.csv` (의약품 상세 정보)
  - `senior_danger_medicine.csv` (노인 위험 약물, 593건)
  - `senior_danger_ingredient.csv` (노인 위험 성분, 105건)
- 한국어 임베딩 모델 `upskyy/bge-m3-korean` 사용 (최초 실행 시 자동 다운로드)
- ChromaDB는 코사인 유사도를 사용하여 벡터 검색 수행
- 모든 검색 API는 임계값 0.9 이상에서만 결과 반환
- 이미지 파일 크기 제한: 최대 10MB
- 지원 이미지 형식: JPG, PNG, GIF 등

## 11. 프로젝트 구조

```
pharm-guard/
├── app/                           # 메인 애플리케이션
│   ├── main.py                   # FastAPI 메인 서버 (통합 서버)
│   ├── core/                     # 핵심 설정 및 모델
│   │   ├── config/              # 설정 파일들 및 미들웨어
│   │   │   ├── config.py        # 프로젝트 설정
│   │   │   └── middleware/      # 요청 시간 측정 등
│   │   └── model/               # AI 모델 파일들
│   │       ├── gemma-3-1b/     # Gemma 3B 모델 (GGUF 파일들)
│   │       └── gliner_ko/      # GLiNER 한국어 NER 모델
│   ├── router/                  # API 라우터
│   │   ├── medicine_total_router.py      # 💊 약품 검색 API
│   │   ├── medicine_detail_router.py     # 💊 약품 상세 정보 API
│   │   ├── gemma_router.py               # 🤖 LLM 서비스 API
│   │   ├── senior_danger_router.py       # ⚠️ 노인 위험 약물 API
│   │   ├── senior_danger_ingredient_router.py # 🧪 노인 위험 성분 API
│   │   ├── document_router.py            # 📄 문서 OCR & NER API
│   │   └── rabbitmq_router.py            # 🐰 RabbitMQ API
│   ├── services/                # 비즈니스 로직
│   │   ├── chromadb_service.py # ChromaDB 연동
│   │   ├── llm_service.py      # LLM 모델 서비스
│   │   ├── ocr_service.py      # OCR 처리 (Google Vision API)
│   │   ├── document_service.py # 문서 OCR & NER 처리
│   │   ├── medicine_search_service.py # 약품 검색 서비스
│   │   └── senior_danger_service.py # 노인 위험 약물 서비스
│   ├── schemas/                 # 데이터 스키마 (Pydantic 모델)
│   │   ├── medicine_total.py   # 약품 통합 정보 스키마
│   │   ├── medicine_detail.py  # 약품 상세 정보 스키마
│   │   ├── document.py         # 문서 OCR & NER 스키마
│   │   ├── llm.py              # LLM 관련 스키마
│   │   ├── senior_danger_medicine.py    # 노인 위험 약물 스키마
│   │   └── senior_danger_ingredient.py  # 노인 위험 성분 스키마
│   └── research/                # 연구 및 개발용
│       ├── demo_app.py         # 데모 애플리케이션
│       └── ocr_ner_ko.py      # OCR & NER 연구용 코드
├── vector_db/                   # 벡터 데이터베이스
│   ├── setup_chromadb.bat      # Windows 자동 설정 스크립트
│   ├── setup_chromadb.sh       # Linux/Mac 자동 설정 스크립트
│   ├── medicine_total_info.csv # 의약품 정보 데이터 (26,000+ 건)
│   ├── senior_danger_medicine.csv # 노인 위험 약물 데이터
│   ├── medicine_total_info_ingestor.py # 의약품 데이터 삽입 스크립트
│   ├── senior_danger_medicine_ingestor.py # 노인 위험 약물 데이터 삽입
│   └── README.md               # 자동 설정 가이드
├── chroma_db_path/             # ChromaDB 데이터 저장소 (Docker 볼륨)
├── minio_data/                 # MinIO 데이터 저장소 (Docker 볼륨)
├── templates/                   # HTML 템플릿
├── requirements.txt             # Python 의존성 (GPU/CPU 지원)
└── README.md                   # 이 파일
```
