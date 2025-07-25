// Jenkins CI/CD 멀티브랜치 파이프라인 정의 파일
// be-prod, fe-prod 브랜치에 커밋이 반영될 때 각각 배포 자동화

// * env.BUILD_NUMBER -> 내장 환경변수

pipeline {
    agent any
    
    tools {
        // Node.js LTS 버전 설정
        nodejs 'NodeJS-18_20_8'
    }

    environment {
        // Docker 경로 설정
        DOCKER_PATH = "/usr/local/bin:${env.PATH}"
        // Jenkins 빌드 번호로 태그 지정
        BUILD_TAG = "${env.BUILD_NUMBER}"
        
        // Backend 환경변수
        BE_IMAGE_NAME = 'kyngmn/handi-backend'
        BE_CONTAINER_NAME = 'backend'
        
        // Frontend S3+CloudFront 환경변수
        S3_BUCKET = 'handi-frontend-bucket'
        CLOUDFRONT_DISTRIBUTION_ID = credentials('cloudfront_distribution_id')
        AWS_DEFAULT_REGION = 'ap-northeast-2'
        
        // 성능 최적화 환경변수
        GRADLE_OPTS = '-Dorg.gradle.daemon=true -Dorg.gradle.parallel=true -Dorg.gradle.caching=true -Xmx2g'
        NODE_OPTIONS = '--max_old_space_size=4096'
        DOCKER_BUILDKIT = '1'
        BUILDKIT_PROGRESS = 'plain'
    }

    stages {
        // CI 단계 - MR target 브랜치 기준 테스트
        stage('[CI] Build & Test') {
            when {
                anyOf {
                    changeRequest(target: 'be-dev')
                    changeRequest(target: 'fe-dev')
                    changeRequest(target: 'be-prod')
                    changeRequest(target: 'fe-prod')
                }
            }
            parallel {
                // Backend CI
                stage('Backend CI') {
                    when {
                        anyOf {
                            changeRequest(target: 'be-dev')
                            changeRequest(target: 'be-prod')
                        }
                    }
                    steps {
                        script {
                            dir('backend') {
                                sh '''
                                    echo "⚙️ Backend 빌드 및 테스트 시작..."
                                    chmod +x ./gradlew
                                    ./gradlew clean build test --parallel --build-cache --daemon --max-workers=4 --configure-on-demand
                                    echo "✅ Backend 빌드 및 테스트 완료"
                                '''
                            }
                        }
                    }
                }
                
                // Frontend CI
                stage('Frontend CI') {
                    when {
                        anyOf {
                            changeRequest(target: 'fe-dev')
                            changeRequest(target: 'fe-prod')
                        }
                    }
                    steps {
                        script {
                            dir('frontend') {
                                sh '''
                                    echo "⚙️ Frontend 빌드 및 테스트 시작..."
                                    
                                    # 환경 설정
                                    export NODE_OPTIONS="--max_old_space_size=4096"
                                    export NPM_CONFIG_REGISTRY="https://registry.npmjs.org/"
                                    
                                    # npm 버전 확인
                                    echo "📋 npm 버전: $(npm --version)"
                                    echo "📋 node 버전: $(node --version)"
                                    
                                    # package-lock.json 확인
                                    if [ ! -f "package-lock.json" ]; then
                                        echo "⚠️ package-lock.json 없음, npm install로 생성"
                                        npm install --package-lock-only
                                    fi
                                    
                                    # npm 캐시 정리 및 재구성
                                    npm cache clean --force
                                    npm cache verify
                                    
                                    # node_modules 완전 제거
                                    rm -rf node_modules
                                    
                                    # 재시도 로직 (더 짧은 타임아웃)
                                    for i in {1..3}; do
                                        echo "🔄 의존성 설치 시도 $i/3..."
                                        if timeout 180 npm ci --no-optional --no-audit --progress=false; then
                                            echo "✅ 의존성 설치 완료"
                                            break
                                        else
                                            echo "⚠️ 시도 $i 실패"
                                            if [ $i -lt 3 ]; then
                                                echo "🧹 정리 후 재시도..."
                                                rm -rf node_modules package-lock.json
                                                npm cache clean --force
                                                npm install --package-lock-only
                                                sleep 10
                                            else
                                                echo "❌ 의존성 설치 최종 실패"
                                                exit 1
                                            fi
                                        fi
                                    done
                                    
                                    npm run test:ci
                                    npm run build
                                    echo "✅ Frontend 빌드 및 테스트 완료"
                                '''
                            }
                        }
                    }
                }
            }
        }
        
        stage('[CD] Deploy Services') {
            when {
                anyOf {
                    branch 'be-prod'
                    branch 'fe-prod'
                    expression { return env.GIT_BRANCH?.endsWith('be-prod') }
                    expression { return env.GIT_BRANCH?.endsWith('fe-prod') }
                }
            }
            stages {
                stage('Backend Environment Check') {
                    when {
                        anyOf {
                            branch 'be-prod'
                            expression { return env.GIT_BRANCH?.endsWith('be-prod') }
                        }
                    }
                    steps {
                        // Docker 환경 확인 (Backend CD 전용 - 강화된 검증)
                        sh '''
                            export PATH="/usr/local/bin:$DOCKER_PATH"
                            echo "🐳 Docker 환경 확인 중..."
                            
                            # Docker 바이너리 확인
                            if ! which docker > /dev/null 2>&1; then
                                echo "❌ Docker not found in PATH"
                                exit 1
                            fi
                            echo "✅ Docker binary found: $(which docker)"
                            
                            # Docker 버전 확인
                            DOCKER_VERSION=$(docker --version 2>/dev/null || echo "")
                            if [ -z "$DOCKER_VERSION" ]; then
                                echo "❌ Docker version check failed"
                                exit 1
                            fi
                            echo "✅ Docker version: $DOCKER_VERSION"
                            
                            # Docker 데몬 상태 확인
                            if ! docker info > /dev/null 2>&1; then
                                echo "❌ Docker daemon not running or not accessible"
                                echo "Docker daemon status check failed"
                                exit 1
                            fi
                            echo "✅ Docker daemon is running"
                            
                            # Docker 디스크 공간 확인
                            DOCKER_SPACE=$(docker system df --format "table {{.Type}}\t{{.Size}}" 2>/dev/null || echo "")
                            if [ -n "$DOCKER_SPACE" ]; then
                                echo "📊 Docker disk usage:"
                                echo "$DOCKER_SPACE"
                            fi
                            
                            echo "🚀 Docker 환경 검증 완료!"
                        '''
                    }
                }
                stage('Deploy') {
                    parallel {
                        // Backend 배포 (be-prod 브랜치에서만)
                        stage('Backend Deploy') {
                            when {
                                anyOf {
                                    branch 'be-prod'
                                    expression { return env.GIT_BRANCH?.endsWith('be-prod') }
                                }
                            }
                            steps {
                                script {
                                    // Backend Build & Test (빠른 실행)
                                    dir('backend') {
                                        sh '''
                                            echo "⚙️ Backend 프로덕션 빌드 시작..."
                                            chmod +x ./gradlew
                                            ./gradlew clean build test --parallel --build-cache --daemon --max-workers=4 --configure-on-demand
                                            echo "✅ Backend 프로덕션 빌드 완료"
                                        '''
                                    }
                                    
                                    // Backend Docker Build & Push
                                    dir('backend') {
                                        sh "echo '🐳 Backend Docker 이미지 빌드 시작...'; docker build --cache-from ${BE_IMAGE_NAME}:latest -f Dockerfile.prod --platform linux/amd64 -t ${BE_IMAGE_NAME}:${BUILD_TAG} . ; echo '✅ Backend Docker 이미지 빌드 완료'"
                                        withCredentials([usernamePassword(credentialsId: 'docker_hub_credentials', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                                            sh '''
                                                echo "📦 Docker Hub에 이미지 푸시 시작..."
                                                echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin
                                                docker push ''' + "${BE_IMAGE_NAME}:${BUILD_TAG}" + '''
                                                docker logout
                                                echo "✅ Docker Hub 푸시 완료"
                                            '''
                                        }
                                    }
                                    
                                    // Deploy with Docker Compose (롤백 지원)
                                    dir('backend') {
                                        withCredentials([
                                            string(credentialsId: 'oauth_naver_id', variable: 'NAVER_ID'),
                                            string(credentialsId: 'oauth_naver_secret', variable: 'NAVER_SECRET'),
                                            string(credentialsId: 'oauth_naver_uri', variable: 'NAVER_URI'),
                                            string(credentialsId: 'oauth_google_id', variable: 'GOOGLE_ID'),
                                            string(credentialsId: 'oauth_google_secret', variable: 'GOOGLE_SECRET'),
                                            string(credentialsId: 'oauth_google_uri', variable: 'GOOGLE_URI'),
                                            string(credentialsId: 'oauth_kakao_id', variable: 'KAKAO_ID'),
                                            string(credentialsId: 'oauth_kakao_uri', variable: 'KAKAO_URI'),
                                            string(credentialsId: 'auth_jwt_secret', variable: 'JWT_SECRET')
                                        ]) {
                                            script {
                                                try {
                                                    sh '''
                                                        # 현재 실행 중인 컨테이너 백업
                                                        CURRENT_IMAGE=$(docker ps --format "table {{.Image}}" | grep backend | head -1 || echo "none")
                                                        echo "💾 현재 백엔드 이미지: $CURRENT_IMAGE"
                                                        
                                                        # 새 버전 배포
                                                        export BUILD_TAG=''' + "${BUILD_TAG}" + '''
                                                        echo "🚀 새 버전 배포: ${BUILD_TAG}"
                                                        
                                                        # Stop existing services
                                                        docker-compose -f docker-compose-prod.yml down || true
                                                        
                                                        # Start new services
                                                        docker-compose -f docker-compose-prod.yml up -d
                                                        
                                                        # Health check (60초 대기 - 더 안정적)
                                                        echo "🔍 헬스체크 진행 중..."
                                                        for i in {1..12}; do
                                                            sleep 5
                                                            if docker-compose -f docker-compose-prod.yml ps | grep "Up" | grep backend; then
                                                                echo "✅ Backend 서비스 정상 작동"
                                                                exit 0
                                                            fi
                                                            echo "⏳ 헬스체크 $i/12 재시도..."
                                                        done
                                                        
                                                        echo "❌ Backend 헬스체크 실패"
                                                        exit 1
                                                    '''
                                                } catch (Exception e) {
                                                    echo "💥 배포 실패! 롤백 시작..."
                                                    sh '''
                                                        echo "🧹 실패한 서비스 정리 중..."
                                                        docker-compose -f docker-compose-prod.yml down || true
                                                        
                                                        echo "🔄 롤백 실행: latest 버전으로 복구"
                                                        export BUILD_TAG=latest
                                                        docker-compose -f docker-compose-prod.yml up -d
                                                        
                                                        echo "🔍 롤백 헬스체크 진행 중..."
                                                        sleep 10
                                                        docker-compose -f docker-compose-prod.yml ps
                                                        docker-compose -f docker-compose-prod.yml logs backend | tail -20
                                                        echo "✅ 롤백 완료"
                                                    '''
                                                    error("Backend 배포 실패로 인한 롤백 완료")
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                
                        // Frontend 배포 (fe-prod 브랜치에서만) - Direct S3+CloudFront 배포
                        stage('Frontend Deploy') {
                            when {
                                anyOf {
                                    branch 'fe-prod'
                                    expression { return env.GIT_BRANCH?.endsWith('fe-prod') }
                                }
                            }
                            steps {
                                script {
                                    // Frontend Build & Test & Deploy
                                    dir('frontend') {
                                        // 의존성 설치 및 테스트 실행
                                        sh '''
                                            echo "📦 Frontend 의존성 설치 시작..."
                                            
                                            # 환경 설정
                                            export NODE_OPTIONS="--max_old_space_size=4096"
                                            export NPM_CONFIG_REGISTRY="https://registry.npmjs.org/"
                                            
                                            # npm 버전 확인
                                            echo "📋 npm 버전: $(npm --version)"
                                            echo "📋 node 버전: $(node --version)"
                                            
                                            # package-lock.json 확인
                                            if [ ! -f "package-lock.json" ]; then
                                                echo "⚠️ package-lock.json 없음, npm install로 생성"
                                                npm install --package-lock-only
                                            fi
                                            
                                            # npm 캐시 정리 및 재구성
                                            npm cache clean --force
                                            npm cache verify
                                            
                                            # node_modules 완전 제거
                                            rm -rf node_modules
                                            
                                            # 재시도 로직 (더 짧은 타임아웃)
                                            for i in {1..3}; do
                                                echo "🔄 의존성 설치 시도 $i/3..."
                                                if timeout 180 npm ci --no-optional --no-audit --progress=false; then
                                                    echo "✅ 의존성 설치 완료"
                                                    break
                                                else
                                                    echo "⚠️ 시도 $i 실패"
                                                    if [ $i -lt 3 ]; then
                                                        echo "🧹 정리 후 재시도..."
                                                        rm -rf node_modules package-lock.json
                                                        npm cache clean --force
                                                        npm install --package-lock-only
                                                        sleep 10
                                                    else
                                                        echo "❌ 의존성 설치 최종 실패"
                                                        exit 1
                                                    fi
                                                fi
                                            done
                                            
                                            echo "🔍 TypeScript 타입 검사 중..."
                                            npm run type-check
                                            echo "✅ 타입 검사 통과"
                                            
                                            echo "🧪 Frontend 테스트 실행 중..."
                                            npm run test:ci
                                            echo "✅ 테스트 통과"
                                            
                                            echo "⚙️ Frontend 빌드 시작..."
                                            NODE_OPTIONS="--max_old_space_size=4096" npm run build
                                            echo "✅ Frontend 빌드 완료"
                                        '''
                                        
                                        // S3 배포 및 CloudFront 캐시 무효화
                                        withCredentials([[$class: 'AmazonWebServicesCredentialsBinding', credentialsId: 'aws_credentials']]) {
                                            sh '''
                                                echo "🚀 프론트엔드 배포 시작..."
                                                
                                                # 환경변수 확인
                                                if [ -z "$S3_BUCKET" ] || [ -z "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
                                                    echo "❗ 필요한 환경변수가 설정되지 않았습니다."
                                                    exit 1
                                                fi
                                                
                                                echo "S3 버킷: $S3_BUCKET"
                                                echo "CloudFront 배포 ID: $CLOUDFRONT_DISTRIBUTION_ID"
                                                
                                                echo "📁 S3에 정적 파일 업로드 중..."
                                                aws s3 sync build/ s3://$S3_BUCKET/dist/ --delete --cache-control "public, max-age=31536000, immutable" --cli-read-timeout 300 --cli-connect-timeout 60 || \
                                                (echo "⚠️ S3 업로드 재시도 중..." && sleep 5 && aws s3 sync build/ s3://$S3_BUCKET/dist/ --delete --cache-control "public, max-age=31536000, immutable" --cli-read-timeout 300 --cli-connect-timeout 60)
                                                
                                                echo "🔄 index.html 캐시 설정 재지정..."
                                                aws s3 cp build/index.html s3://$S3_BUCKET/dist/index.html --cache-control "public, max-age=0, must-revalidate" --cli-read-timeout 300 --cli-connect-timeout 60 || \
                                                (echo "⚠️ index.html 업로드 재시도 중..." && sleep 5 && aws s3 cp build/index.html s3://$S3_BUCKET/dist/index.html --cache-control "public, max-age=0, must-revalidate" --cli-read-timeout 300 --cli-connect-timeout 60)
                                                
                                                echo "♻️ CloudFront 캐시 무효화 요청 중..."
                                                INVALIDATION_ID=$(aws cloudfront create-invalidation \
                                                --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
                                                --paths "/*" \
                                                --query "Invalidation.Id" \
                                                --output text)
                                                
                                                echo "📋 무효화 ID: $INVALIDATION_ID"
                                                
                                                echo "⏳ 무효화 완료 대기 중..."
                                                aws cloudfront wait invalidation-completed \
                                                --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
                                                --id $INVALIDATION_ID
                                                
                                                echo "🔍 배포 상태 확인..."
                                                aws s3 ls s3://$S3_BUCKET/dist/index.html
                                                
                                                echo "🎉 프론트엔드 배포 완료!"
                                            '''
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}