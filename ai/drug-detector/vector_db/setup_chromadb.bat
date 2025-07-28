@echo off
REM ChromaDB 및 데이터 초기화 자동 설정 스크립트 (Windows용)
REM 사용법: setup_chromadb.bat

setlocal enabledelayedexpansion

echo ==========================================
echo   ChromaDB 및 데이터 초기화 시작
echo ==========================================

REM 스크립트가 있는 디렉토리로 이동
cd /d "%~dp0"
echo 현재 작업 디렉토리: %CD%

REM 1. 기존 ChromaDB 컨테이너가 실행 중인지 확인하고 정리
echo 1. 기존 ChromaDB 컨테이너 확인 및 정리...

REM 실행 중인 컨테이너 확인 및 중지
for /f "tokens=*" %%i in ('docker ps -q -f name=chromadb 2^>nul') do (
    echo    기존 ChromaDB 컨테이너를 중지합니다...
    docker stop chromadb >nul 2>&1
)

REM 모든 컨테이너 확인 및 제거
for /f "tokens=*" %%i in ('docker ps -a -q -f name=chromadb 2^>nul') do (
    echo    기존 ChromaDB 컨테이너를 제거합니다...
    docker rm chromadb >nul 2>&1
)

REM 2. ChromaDB 볼륨 디렉토리 생성
echo 2. ChromaDB 볼륨 디렉토리 생성...
set "CHROMA_DB_PATH=.\chroma_db_path"
if not exist "%CHROMA_DB_PATH%" mkdir "%CHROMA_DB_PATH%"
echo    ChromaDB 데이터 저장 경로: %CD%\%CHROMA_DB_PATH%

REM 3. ChromaDB 컨테이너 실행
echo 3. ChromaDB 컨테이너 실행 중...
docker run -d --rm --name chromadb -p 8000:8000 -v "%CD%\chroma_db_path:/chroma/chroma" -e IS_PERSISTENT=TRUE -e ANONYMIZED_TELEMETRY=TRUE chromadb/chroma:latest

if errorlevel 1 (
    echo    오류: ChromaDB 컨테이너 실행 실패
    exit /b 1
)

echo    ChromaDB 컨테이너가 백그라운드에서 실행되었습니다.

REM 4. ChromaDB 서버가 준비될 때까지 대기
echo 4. ChromaDB 서버 준비 대기...
set /a max_attempts=30
set /a attempt=0

:wait_loop
set /a attempt+=1
curl -s http://localhost:8000/api/v1/heartbeat >nul 2>&1
if not errorlevel 1 (
    echo    ChromaDB 서버가 준비되었습니다!
    goto server_ready
)

if !attempt! geq !max_attempts! (
    echo    오류: ChromaDB 서버가 시작되지 않았습니다.
    echo    컨테이너 로그 확인: docker logs chromadb
    exit /b 1
)

echo    ChromaDB 서버 대기 중... (!attempt!/!max_attempts!)
timeout /t 2 /nobreak >nul
goto wait_loop

:server_ready

REM 5. 필요한 파일들이 존재하는지 확인
echo 5. 데이터 파일 및 스크립트 확인...

set "SKIP_MEDICINE=false"
set "SKIP_SENIOR=false"

if not exist "medicine_total_info.csv" (
    echo    경고: medicine_total_info.csv 파일이 없습니다.
    echo    의약품 정보 데이터를 건너뜁니다.
    set "SKIP_MEDICINE=true"
) else (
    echo    ✓ medicine_total_info.csv 파일 확인됨
)

if not exist "senior_danger_medicine.csv" (
    echo    경고: senior_danger_medicine.csv 파일이 없습니다.
    echo    노인 위험 약물 데이터를 건너뜁니다.
    set "SKIP_SENIOR=true"
) else (
    echo    ✓ senior_danger_medicine.csv 파일 확인됨
)

if not exist "medicine_total_info_ingestor.py" (
    echo    오류: medicine_total_info_ingestor.py 파일이 없습니다.
    exit /b 1
)

if not exist "senior_danger_medicine_ingestor.py" (
    echo    오류: senior_danger_medicine_ingestor.py 파일이 없습니다.
    exit /b 1
)

REM 6. 의약품 정보 데이터 수집
if "%SKIP_MEDICINE%" == "false" (
    echo 6. 의약품 정보 데이터 수집 시작...
    echo    python medicine_total_info_ingestor.py 실행 중...
    
    python medicine_total_info_ingestor.py
    if errorlevel 1 (
        echo    오류: 의약품 정보 데이터 수집 실패
        echo    ChromaDB 컨테이너 로그: docker logs chromadb
        exit /b 1
    )
    echo    ✓ 의약품 정보 데이터 수집 완료
) else (
    echo 6. 의약품 정보 데이터 수집 건너뜀 ^(파일 없음^)
)

REM 7. 노인 위험 약물 데이터 수집
if "%SKIP_SENIOR%" == "false" (
    echo 7. 노인 위험 약물 데이터 수집 시작...
    echo    python senior_danger_medicine_ingestor.py 실행 중...
    
    python senior_danger_medicine_ingestor.py
    if errorlevel 1 (
        echo    오류: 노인 위험 약물 데이터 수집 실패
        echo    ChromaDB 컨테이너 로그: docker logs chromadb
        exit /b 1
    )
    echo    ✓ 노인 위험 약물 데이터 수집 완료
) else (
    echo 7. 노인 위험 약물 데이터 수집 건너뜀 ^(파일 없음^)
)

REM 8. 완료 메시지 및 상태 확인
echo ==========================================
echo   설정 완료!
echo ==========================================
echo ChromaDB 서버: http://localhost:8000
echo ChromaDB 데이터 경로: %CD%\chroma_db_path
echo.
echo 컨테이너 상태 확인:
docker ps -f name=chromadb --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo.
echo 사용 가능한 명령어:
echo   - 컨테이너 중지: docker stop chromadb
echo   - 컨테이너 로그 확인: docker logs chromadb
echo   - ChromaDB API 테스트: curl http://localhost:8000/api/v1/heartbeat
echo.
echo 데이터 초기화가 완료되었습니다!

pause