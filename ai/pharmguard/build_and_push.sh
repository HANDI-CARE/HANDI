#!/usr/bin/env bash
set -euo pipefail

# Usage: ./build_and_push.sh [TAG] [DOCKER_USER]
# Defaults: TAG=latest, DOCKER_USER=qudcks8084

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

TAG="${1:-latest}"
DOCKER_USER="${2:-${DOCKER_USER:-chane00}}"

LOCAL_IMAGE="handi-pharmguard:${TAG}"
REMOTE_IMAGE="${DOCKER_USER}/handi-pharmguard:${TAG}"

echo "Building ${LOCAL_IMAGE} (context: $(pwd))"
docker build -t "${LOCAL_IMAGE}" -f Dockerfile .

echo "Tagging ${LOCAL_IMAGE} -> ${REMOTE_IMAGE}"
docker tag "${LOCAL_IMAGE}" "${REMOTE_IMAGE}"

echo "Pushing ${REMOTE_IMAGE} (docker login required)"
docker push "${REMOTE_IMAGE}"

echo "Done: ${REMOTE_IMAGE}"


