# 개인정보 마스킹 시스템

## 📖 프로젝트 개요

OCR(광학 문자 인식)과 NER(개체명 인식) 기술을 활용하여 문서 이미지에서 개인정보를 자동으로 탐지하고 마스킹하는 시스템입니다.

## ✨ 주요 기능

### 🔍 OCR & NER 기능
- **Google Vision API**를 통한 정확한 텍스트 추출
- **GLiNER-ko** 모델을 사용한 한국어 개체명 인식
- 지원 개체 유형: 인명(PERSON), 지명(LOCATION), 유물/제품(ARTIFACTS), 수량(QUANTITY)

### 🎭 인터랙티브 마스킹
- **실시간 바운딩박스** 오버레이 표시
- **클릭 토글** 마스킹 기능
- **텍스트 검색** 및 필터링
- **선택적 마스킹** - 원하는 영역만 마스킹 가능

### 🖥️ 웹 인터페이스
- **문서 보관함** 스타일의 메인 화면
- **모달 기반** 업로드 및 처리 시스템
- **드래그 앤 드롭** 파일 업로드
- **반응형 디자인** - 모바일/태블릿/데스크톱 지원

## 🏗️ 시스템 구조

```
privacy-masking/
├── ocr_ner_ko.py           # FastAPI 백엔드 서버
├── gliner_ko/              # GLiNER 한국어 모델
├── ocr_ner_ko_react/       # React 프론트엔드
├── requirements.txt        # Python 의존성
├── environment.yml         # Conda 환경 설정
└── README.md              # 프로젝트 문서
```

## 🚀 설치 및 실행

### 1. 환경 설정

#### pip 사용
```bash
pip install -r requirements.txt
```

#### conda 사용
```bash
conda env create -f environment.yml
conda activate ner_ko
```

### 2. Google Vision API 설정

`.env` 파일을 생성하고 Google Vision API 키를 설정하세요:

```env
GOOGLE_VISION_API_KEY=your_api_key_here
# 또는 서비스 계정 JSON 파일 경로
GOOGLE_VISION_API_KEY=/path/to/service-account.json
```

### 3. GLiNER 모델 준비

`gliner_ko` 디렉토리에 GLiNER 한국어 모델 파일들이 있는지 확인하세요:
- `gliner_config.json`
- `pytorch_model.bin`

### 4. 백엔드 서버 실행

```bash
python ocr_ner_ko.py
```

서버가 `http://localhost:8080`에서 실행됩니다.

### 5. 프론트엔드 실행

```bash
cd ocr_ner_ko_react
npm install
npm start
```

React 앱이 `http://localhost:8888`에서 실행됩니다.

## 📡 API 엔드포인트

### `/new_extract_all` (POST)
- **기능**: 이미지에서 모든 텍스트와 개체 정보 추출
- **입력**: 이미지 파일 (multipart/form-data)
- **출력**: word_boxes (텍스트 영역과 개체 정보)

### `/new_extract_entities` (POST)
- **기능**: 개체로 분류된 텍스트만 추출
- **입력**: 이미지 파일 (multipart/form-data)
- **출력**: entities (개체 정보만)

### `/mask_image` (POST)
- **기능**: 선택된 영역을 마스킹한 이미지 생성
- **입력**: 이미지 파일 + 마스킹 대상 JSON
- **출력**: 마스킹된 이미지 파일

## 🎯 사용 방법

1. **문서 업로드**: "새 문서 추가" 버튼 클릭
2. **이미지 선택**: 드래그 앤 드롭 또는 파일 선택
3. **자동 처리**: OCR + NER 자동 실행
4. **마스킹 편집**: 
   - 이미지 위 바운딩박스 클릭으로 토글
   - 사이드바에서 체크박스로 선택/해제
   - 검색창으로 특정 텍스트 필터링
5. **이미지 생성**: "마스킹 이미지 생성" 버튼 클릭
6. **다운로드**: 처리된 이미지 다운로드

## 🔧 기술 스택

### Backend
- **FastAPI** - 웹 프레임워크
- **Google Vision API** - OCR
- **GLiNER** - 한국어 NER
- **Pillow** - 이미지 처리

### Frontend
- **React** - 사용자 인터페이스
- **CSS Grid/Flexbox** - 반응형 레이아웃
- **Axios** - HTTP 클라이언트

## 🎨 주요 특징

### 정확한 바운딩박스 매핑
- OCR 결과와 NER 결과를 정확하게 매핑
- 픽셀 단위 정밀한 바운딩박스 계산
- 이미지 크기와 표시 크기 자동 스케일링

### 사용자 친화적 인터페이스
- style_demo 기반 모던 디자인
- 직관적인 클릭 토글 인터랙션
- 실시간 검색 및 필터링
- 모바일 반응형 지원

### 개인정보 보호
- 특정 개체 유형만 자동 마스킹
- 사용자가 직접 선택 가능
- 특수문자 자동 제외
- 안전한 이미지 처리

## 🐛 문제 해결

### GLiNER 모델 로드 실패
```bash
# gliner_ko 디렉토리 확인
ls -la gliner_ko/
```

### Google Vision API 오류
- API 키가 올바른지 확인
- API 사용량 한도 확인
- 서비스 계정 권한 확인

### 포트 충돌
```bash
# 백엔드 포트 변경
uvicorn ocr_ner_ko:app --host 0.0.0.0 --port 8081

# 프론트엔드 포트 변경
PORT=8889 npm start
```

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 🤝 기여

버그 리포트나 기능 제안은 이슈를 통해 알려주세요.

## 📞 문의

프로젝트 관련 문의사항이 있으시면 이슈를 생성해 주세요.