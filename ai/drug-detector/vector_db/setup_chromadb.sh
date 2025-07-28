#!/bin/bash

# ChromaDB 및 데이터 초기화 자동 설정 스크립트
# 사용법: ./setup_chromadb.sh

set -e  # 오류 발생 시 스크립트 중단

echo "=========================================="
echo "  ChromaDB 및 데이터 초기화 시작"
echo "=========================================="

# 스크립트가 있는 디렉토리로 이동
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "현재 작업 디렉토리: $(pwd)"

# 1. 기존 ChromaDB 컨테이너가 실행 중인지 확인하고 정리
echo "1. 기존 ChromaDB 컨테이너 확인 및 정리..."
if docker ps -q -f name=chromadb | grep -q .; then
    echo "   기존 ChromaDB 컨테이너를 중지합니다..."
    docker stop chromadb
fi

if docker ps -a -q -f name=chromadb | grep -q .; then
    echo "   기존 ChromaDB 컨테이너를 제거합니다..."
    docker rm chromadb
fi

# 2. ChromaDB 볼륨 디렉토리 생성
echo "2. ChromaDB 볼륨 디렉토리 생성..."
CHROMA_DB_PATH="./chroma_db_path"
mkdir -p "$CHROMA_DB_PATH"
echo "   ChromaDB 데이터 저장 경로: $(realpath $CHROMA_DB_PATH)"

# 3. ChromaDB 컨테이너 실행
echo "3. ChromaDB 컨테이너 실행 중..."
docker run -d \
    --rm \
    --name chromadb \
    -p 8000:8000 \
    -v "$(realpath $CHROMA_DB_PATH):/chroma/chroma" \
    -e IS_PERSISTENT=TRUE \
    -e ANONYMIZED_TELEMETRY=TRUE \
    chromadb/chroma:latest

echo "   ChromaDB 컨테이너가 백그라운드에서 실행되었습니다."

# 4. ChromaDB 서버가 준비될 때까지 대기
echo "4. ChromaDB 서버 준비 대기..."
max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
    if curl -s http://localhost:8000/api/v1/heartbeat > /dev/null 2>&1; then
        echo "   ChromaDB 서버가 준비되었습니다!"
        break
    fi
    
    attempt=$((attempt + 1))
    echo "   ChromaDB 서버 대기 중... ($attempt/$max_attempts)"
    sleep 2
done

if [ $attempt -eq $max_attempts ]; then
    echo "   오류: ChromaDB 서버가 시작되지 않았습니다."
    echo "   컨테이너 로그 확인: docker logs chromadb"
    exit 1
fi

# 5. 필요한 파일들이 존재하는지 확인
echo "5. 데이터 파일 및 스크립트 확인..."

# CSV 파일 확인
if [ ! -f "medicine_total_info.csv" ]; then
    echo "   경고: medicine_total_info.csv 파일이 없습니다."
    echo "   의약품 정보 데이터를 건너뜁니다."
    SKIP_MEDICINE=true
else
    echo "   ✓ medicine_total_info.csv 파일 확인됨"
    SKIP_MEDICINE=false
fi

if [ ! -f "senior_danger_medicine.csv" ]; then
    echo "   경고: senior_danger_medicine.csv 파일이 없습니다."
    echo "   노인 위험 약물 데이터를 건너뜁니다."
    SKIP_SENIOR=true
else
    echo "   ✓ senior_danger_medicine.csv 파일 확인됨"
    SKIP_SENIOR=false
fi

# Python 스크립트 파일 확인
if [ ! -f "medicine_total_info_ingestor.py" ]; then
    echo "   오류: medicine_total_info_ingestor.py 파일이 없습니다."
    exit 1
fi

if [ ! -f "senior_danger_medicine_ingestor.py" ]; then
    echo "   오류: senior_danger_medicine_ingestor.py 파일이 없습니다."
    exit 1
fi

# 6. 의약품 정보 데이터 수집
if [ "$SKIP_MEDICINE" = false ]; then
    echo "6. 의약품 정보 데이터 수집 시작..."
    echo "   python medicine_total_info_ingestor.py 실행 중..."
    
    if python medicine_total_info_ingestor.py; then
        echo "   ✓ 의약품 정보 데이터 수집 완료"
    else
        echo "   오류: 의약품 정보 데이터 수집 실패"
        echo "   ChromaDB 컨테이너 로그: docker logs chromadb"
        exit 1
    fi
else
    echo "6. 의약품 정보 데이터 수집 건너뜀 (파일 없음)"
fi

# 7. 노인 위험 약물 데이터 수집
if [ "$SKIP_SENIOR" = false ]; then
    echo "7. 노인 위험 약물 데이터 수집 시작..."
    echo "   python senior_danger_medicine_ingestor.py 실행 중..."
    
    if python senior_danger_medicine_ingestor.py; then
        echo "   ✓ 노인 위험 약물 데이터 수집 완료"
    else
        echo "   오류: 노인 위험 약물 데이터 수집 실패"
        echo "   ChromaDB 컨테이너 로그: docker logs chromadb"
        exit 1
    fi
else
    echo "7. 노인 위험 약물 데이터 수집 건너뜀 (파일 없음)"
fi

# 8. 완료 메시지 및 상태 확인
echo "=========================================="
echo "  설정 완료!"
echo "=========================================="
echo "ChromaDB 서버: http://localhost:8000"
echo "ChromaDB 데이터 경로: $(realpath $CHROMA_DB_PATH)"
echo ""
echo "컨테이너 상태 확인:"
docker ps -f name=chromadb --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""
echo "사용 가능한 명령어:"
echo "  - 컨테이너 중지: docker stop chromadb"
echo "  - 컨테이너 로그 확인: docker logs chromadb"
echo "  - ChromaDB API 테스트: curl http://localhost:8000/api/v1/heartbeat"
echo ""
echo "데이터 초기화가 완료되었습니다!"