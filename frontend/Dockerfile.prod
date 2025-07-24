
# 베이스 스테이지: 의존성 설치
FROM node:18-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --cache /tmp/npm-cache

# 테스트 스테이지
FROM base AS test
COPY . .
RUN npm run test -- --coverage --watchAll=false

# 빌드 스테이지
FROM test AS build
RUN npm run build

# 배포 스테이지: S3 업로드 + CloudFront 무효화
FROM alpine:latest AS deploy
RUN apk update && apk upgrade && apk add --no-cache aws-cli zip
WORKDIR /app
COPY --from=build /app/build ./build

# 배포 스크립트 작성
RUN cat <<'EOF' > deploy.sh
#!/bin/sh

set -e

echo "🚀 프론트엔드 배포 시작..."

# 환경변수 확인
[ -z "$S3_BUCKET" ] && echo "❗ S3_BUCKET 환경변수가 설정되지 않았습니다." && exit 1
[ -z "$CLOUDFRONT_DISTRIBUTION_ID" ] && echo "❗ CLOUDFRONT_DISTRIBUTION_ID 환경변수가 설정되지 않았습니다." && exit 1
[ -z "$AWS_ACCESS_KEY_ID" ] && echo "❗ AWS 자격증명이 설정되지 않았습니다." && exit 1
[ -z "$AWS_SECRET_ACCESS_KEY" ] && echo "❗ AWS 자격증명이 설정되지 않았습니다." && exit 1

echo "S3 버킷: $S3_BUCKET"
echo "CloudFront 배포 ID: $CLOUDFRONT_DISTRIBUTION_ID"

echo "📁 S3에 정적 파일 업로드 중..."
aws s3 sync build/ s3://$S3_BUCKET/dist/ --delete --cache-control "public, max-age=31536000, immutable" || \
  (echo "⚠️ S3 업로드 재시도 중..." && sleep 5 && aws s3 sync build/ s3://$S3_BUCKET/dist/ --delete --cache-control "public, max-age=31536000, immutable")

echo "🔄 index.html 캐시 설정 재지정..."
aws s3 cp build/index.html s3://$S3_BUCKET/dist/index.html --cache-control "public, max-age=0, must-revalidate" || \
  (echo "⚠️ index.html 업로드 재시도 중..." && sleep 5 && aws s3 cp build/index.html s3://$S3_BUCKET/dist/index.html --cache-control "public, max-age=0, must-revalidate")

echo "♻️ CloudFront 캐시 무효화 요청 중..."
INVALIDATION_ID=$(aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
  --paths "/*" \
  --query "Invalidation.Id" \
  --output text)

echo "📋 무효화 ID: $INVALIDATION_ID"

if [ "$WAIT_FOR_INVALIDATION" = "true" ]; then
  echo "⏳ 무효화 완료 대기 중..."
  aws cloudfront wait invalidation-completed \
    --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
    --id $INVALIDATION_ID
  echo "✅ CloudFront 무효화 완료!"
fi

echo "🔍 배포 상태 확인..."
aws s3 ls s3://$S3_BUCKET/dist/index.html

echo "🎉 프론트엔드 배포 완료!"
EOF

RUN chmod +x deploy.sh

CMD ["./deploy.sh"]
