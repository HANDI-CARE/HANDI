#!/bin/sh
set -e

# 필수 환경변수 검증
if [ -z "$LIVEKIT_API_KEY" ] || [ -z "$LIVEKIT_API_SECRET" ]; then
    echo "ERROR: LIVEKIT_API_KEY / LIVEKIT_API_SECRET 환경변수가 설정되지 않았습니다." >&2
    exit 1
fi

if [ -z "$REDIS_PASSWORD" ]; then
    echo "ERROR: REDIS_PASSWORD 환경변수가 설정되지 않았습니다." >&2
    exit 1
fi

if [ -z "$MINIO_ACCESS_KEY" ] || [ -z "$MINIO_SECRET_KEY" ]; then
    echo "ERROR: MINIO_ACCESS_KEY / MINIO_SECRET_KEY 환경변수가 설정되지 않았습니다." >&2
    exit 1
fi

# 더미 오디오 환경 설정 (PulseAudio 대신)
echo "Setting up dummy audio environment..."
export PULSE_RUNTIME_PATH=/tmp/pulse-runtime
export PULSE_STATE_PATH=/tmp/pulse-state
export PULSE_CONFIG_PATH=/tmp/pulse-config
mkdir -p $PULSE_RUNTIME_PATH $PULSE_STATE_PATH $PULSE_CONFIG_PATH

# PulseAudio 설정 파일 생성
cat > $PULSE_CONFIG_PATH/default.pa << 'EOF'
load-module module-null-sink sink_name=dummy
set-default-sink dummy
EOF

# 시스템 모드로 PulseAudio 시작
pulseaudio --system --disallow-exit --disallow-module-loading=false --daemonize=false &
sleep 3

# egress.yaml의 환경변수 치환
RESOLVED_CONFIG_PATH="/tmp/egress.resolved.yaml"
SRC_CONFIG_PATH="/etc/egress.yaml"

if [ ! -f "$SRC_CONFIG_PATH" ]; then
    echo "ERROR: $SRC_CONFIG_PATH not found" >&2
    exit 1
fi

if command -v envsubst >/dev/null 2>&1; then
    envsubst < "$SRC_CONFIG_PATH" > "$RESOLVED_CONFIG_PATH"
else
    echo "envsubst not found; using sed fallback for variable substitution" >&2
    cp "$SRC_CONFIG_PATH" "$RESOLVED_CONFIG_PATH"
    sed -i.bak "s|\${LIVEKIT_API_KEY}|${LIVEKIT_API_KEY}|g" "$RESOLVED_CONFIG_PATH"
    sed -i.bak "s|\${LIVEKIT_API_SECRET}|${LIVEKIT_API_SECRET}|g" "$RESOLVED_CONFIG_PATH"
    sed -i.bak "s|\${REDIS_PASSWORD}|${REDIS_PASSWORD}|g" "$RESOLVED_CONFIG_PATH"
    sed -i.bak "s|\${MINIO_ACCESS_KEY}|${MINIO_ACCESS_KEY}|g" "$RESOLVED_CONFIG_PATH"
    sed -i.bak "s|\${MINIO_SECRET_KEY}|${MINIO_SECRET_KEY}|g" "$RESOLVED_CONFIG_PATH"
    rm -f "${RESOLVED_CONFIG_PATH}.bak"
fi

echo "Egress 설정 파일이 환경변수로 치환되었습니다: $RESOLVED_CONFIG_PATH"

# egress 실행
export EGRESS_CONFIG_FILE="$RESOLVED_CONFIG_PATH"

# 인수가 없으면 기본 명령어 실행
if [ $# -eq 0 ]; then
    exec egress
else
    exec "$@"
fi