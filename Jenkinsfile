// Jenkins CI/CD 멀티브랜치 파이프라인 정의 파일
// be-prod, fe-prod 브랜치에 커밋이 반영될 때 각각 배포 자동화

// * env.BUILD_NUMBER -> 내장 환경변수

pipeline {
    agent any

    tools {
        // Node.js LTS 버전 설정
        nodejs 'NodeJS-22_16-LTS'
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
        CLOUDFRONT_DISTRIBUTION_ID = 'E99NR0UB75Y6I'  // CloudFront Distribution ID로 변경 필요
        
        // 포트 설정
        BE_PORT = '8080'
    }

    stages {
        stage('Debug Docker') {
            steps {
                sh '''
                    export PATH="/usr/local/bin:$DOCKER_PATH"
                    echo $PATH
                    which docker || echo "docker not found"
                    docker --version || echo "docker version failed"
                '''
            }
        }

        // 현재 브랜치 확인(로깅용)
        stage('Check Branch') {
            steps {
                echo "현재 브랜치: ${env.GIT_BRANCH}"
                echo "빌드 번호: ${env.BUILD_NUMBER}"
            }
        }

        stage('Deploy Services') {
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
                            // Backend Build & Test
                            dir('backend') {
                                sh '''
                                    chmod +x ./gradlew
                                    ./gradlew clean build
                                    ./gradlew test
                                '''
                            }
                            
                            // Backend Docker Build & Push
                            dir('backend') {
                                sh "docker build --cache-from ${BE_IMAGE_NAME}:latest --platform linux/amd64 -t ${BE_IMAGE_NAME}:${BUILD_TAG} ."
                                withCredentials([usernamePassword(credentialsId: 'docker_hub_credentials', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                                    sh '''
                                        echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin
                                        docker push ''' + "${BE_IMAGE_NAME}:${BUILD_TAG}" + '''
                                        docker logout
                                    '''
                                }
                            }
                            
                            // Deploy with Docker Compose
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
                                    sh '''
                                        # Stop existing services
                                        docker-compose -f docker-compose-prod.yml down || true
                                        
                                        # Set environment variables for Docker Compose
                                        export BUILD_TAG=''' + "${BUILD_TAG}" + '''
                                        
                                        # Start services with Production Docker Compose
                                        docker-compose -f docker-compose-prod.yml up -d
                                        
                                        # Check service health
                                        docker-compose -f docker-compose-prod.yml ps
                                        docker-compose -f docker-compose-prod.yml logs backend
                                    '''
                                }
                            }
                        }
                    }
                }
                
                // Frontend 배포 (fe-prod 브랜치에서만) - S3+CloudFront
                stage('Frontend Deploy') {
                    when {
                        anyOf {
                            branch 'fe-prod'
                            expression { return env.GIT_BRANCH?.endsWith('fe-prod') }
                        }
                    }
                    steps {
                        script {
                            // Frontend Build & Test (React + TypeScript)
                            dir('frontend') {
                                sh '''
                                    npm ci
                                    npm run test -- --coverage --watchAll=false
                                    npm run build
                                '''
                            }
                            
                            // S3에 정적 파일 업로드
                            dir('frontend') {
                                withCredentials([[$class: 'AmazonWebServicesCredentialsBinding', credentialsId: 'aws_credentials']]) {
                                    sh '''
                                        aws s3 sync build/ s3://''' + "${S3_BUCKET}" + '''/ --delete
                                        aws s3 cp build/index.html s3://''' + "${S3_BUCKET}" + '''/index.html --cache-control "no-cache"
                                    '''
                                }
                            }
                            
                            // CloudFront 캐시 무효화
                            withCredentials([[$class: 'AmazonWebServicesCredentialsBinding', credentialsId: 'aws_credentials']]) {
                                sh '''
                                    aws cloudfront create-invalidation --distribution-id ''' + "${CLOUDFRONT_DISTRIBUTION_ID}" + ''' --paths "/*"
                                '''
                            }
                        }
                    }
                }
            }
        }
    }
}