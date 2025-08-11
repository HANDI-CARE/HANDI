@echo off
setlocal ENABLEDELAYEDEXPANSION

REM One-shot deploy script for Windows to start the full stack
REM Steps:
REM  1) docker compose up -d chromadb
REM  2) docker compose run --rm vectordb-init
REM  3) docker compose up -d handi-llm handi-pharmguard

cd /d %~dp0

REM Detect docker compose command
docker compose version >NUL 2>&1
if %ERRORLEVEL%==0 (
  set "COMPOSE_CMD=docker compose"
) else (
  docker-compose version >NUL 2>&1
  if %ERRORLEVEL%==0 (
    set "COMPOSE_CMD=docker-compose"
  ) else (
    echo [ERROR] docker compose not found. Please install Docker Desktop/Compose.
    exit /b 1
  )
)

call :log "Step 0/3: Pull latest images (optional)"
%COMPOSE_CMD% pull

call :log "Step 1/3: Start ChromaDB"
%COMPOSE_CMD% up -d chromadb || goto :error
call :wait_http "http://localhost:8000/api/v2/heartbeat" 240 2
if NOT "%ERRORLEVEL%"=="0" (
  call :wait_http "http://localhost:8000/api/v1/heartbeat" 240 2 || goto :error
)

call :log "Step 2/3: Initialize Vector DB collections (this may take a while)"
%COMPOSE_CMD% run --rm vectordb-init || goto :error
call :log "Vector DB initialization completed"

call :log "Step 3/3: Start application services (handi-llm, handi-pharmguard)"
%COMPOSE_CMD% up -d handi-llm handi-pharmguard || goto :error

call :wait_http "http://localhost:5501/health" 180 2 || goto :error
call :wait_http "http://localhost:5500/api/v1/drug/health-chromadb" 180 2 || goto :error

call :log "All services are up and healthy. Summary:"
%COMPOSE_CMD% ps
call :log "Docs:"
call :log " - LLM API docs:       http://localhost:5501/docs"
call :log " - PharmGuard docs:    http://localhost:5500/docs"
call :log " - ChromaDB heartbeat: http://localhost:8000/api/v2/heartbeat"
exit /b 0

:error
echo [ERROR] Deployment failed. See logs above.
exit /b 1

REM ===== Subroutines =====
:log
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "Get-Date -Format 'yyyy-MM-dd HH:mm:ss'"`) do set TS=%%i
echo [!TS!] %~1
goto :eof

:wait_http
set "URL=%~1"
set "TIMEOUT=%~2"
set "INTERVAL=%~3"
set /a MAX_ATTEMPTS=TIMEOUT/INTERVAL
if %MAX_ATTEMPTS% LSS 1 set MAX_ATTEMPTS=1
set /a ATTEMPT=0

:wait_loop
set /a ATTEMPT+=1
for /f "usebackq delims=" %%s in (`powershell -NoProfile -Command "try{(Invoke-WebRequest -Uri '%URL%' -TimeoutSec %INTERVAL% -UseBasicParsing).StatusCode}catch{0}"`) do set CODE=%%s
if "!CODE!"=="200" (
  call :log "OK: %URL% is ready"
  exit /b 0
)
if !ATTEMPT! GEQ %MAX_ATTEMPTS% (
  call :log "Timeout waiting for %URL%"
  exit /b 1
)
timeout /t %INTERVAL% >NUL
goto :wait_loop


