#!/usr/bin/env bash
set -euo pipefail

# One-shot deploy script for EC2 (Ubuntu) to start the full stack
# Steps:
#  1) docker compose up -d chromadb
#  2) docker compose run --rm vectordb-init
#  3) docker compose up -d handi-llm handi-pharmguard
#
# Usage:
#  chmod +x deploy_ec2.sh
#  ./deploy_ec2.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

log() {
  echo "[ $(date +'%Y-%m-%d %H:%M:%S') ] $*"
}

fail() {
  echo "[ $(date +'%Y-%m-%d %H:%M:%S') ] ERROR: $*" >&2
  exit 1
}

check_cmd() {
  command -v "$1" >/dev/null 2>&1 || fail "Required command not found: $1"
}

wait_for_http_200() {
  local url="$1"
  local timeout_sec="${2:-240}"
  local interval="${3:-2}"

  log "Waiting for HTTP 200 at $url (timeout=${timeout_sec}s)"
  local start_ts
  start_ts=$(date +%s)
  local attempt=0
  while :; do
    attempt=$((attempt+1))
    if curl -sS -o /dev/null -w "%{http_code}" "$url" | grep -q '^200$'; then
      log "OK: $url is ready"
      break
    fi
    local now
    now=$(date +%s)
    if (( now - start_ts >= timeout_sec )); then
      fail "Timeout waiting for $url"
    fi
    sleep "$interval"
  done
}

# Pre-flight checks
check_cmd docker
check_cmd curl

log "Step 0/3: Pull latest images (optional)"
if ! docker compose pull; then
  log "pull failed or skipped; continuing"
fi

log "Step 1/3: Start ChromaDB"
docker compose up -d chromadb
wait_for_http_200 "http://localhost:8000/api/v2/heartbeat" 240 2 || true
# Fallback for older API
if ! curl -sS -o /dev/null -w "%{http_code}" http://localhost:8000/api/v2/heartbeat | grep -q '^200$'; then
  wait_for_http_200 "http://localhost:8000/api/v1/heartbeat" 240 2
fi

log "Step 2/3: Initialize Vector DB collections (this may take a while)"
docker compose run --rm vectordb-init
log "Vector DB initialization completed"

log "Step 3/3: Start application services (handi-llm, handi-pharmguard)"
docker compose up -d handi-llm handi-pharmguard

# Health checks
wait_for_http_200 "http://localhost:5501/health" 180 2
wait_for_http_200 "http://localhost:5500/api/v1/drug/health-chromadb" 180 2

log "All services are up and healthy. Summary:"
docker compose ps || true
log "Docs:"
log " - LLM API docs:       http://<EC2_PUBLIC_IP>:5501/docs"
log " - PharmGuard docs:    http://<EC2_PUBLIC_IP>:5500/docs"
log " - ChromaDB heartbeat: http://<EC2_PUBLIC_IP>:8000/api/v2/heartbeat"


