"""
비디오 분석 서비스 - MinIO에서 파일을 다운받아 STT + LLM 처리
"""
import os
import time
import uuid
import tempfile
import httpx
from urllib.parse import urlparse
from minio import Minio
from minio.error import S3Error
from fastapi import HTTPException
from app.core.config.config import settings
from app.core.logger import logger
from app.schemas.video_analysis import VideoSummaryRequest, VideoSummaryResponse, ProcessingTimes
from app.services.whisper_service import whisper_service
from app.services.llm_service import llm_service


class VideoAnalysisService:
    def __init__(self):
        self.minio_client = Minio(
            settings.MINIO_ENDPOINT,
            access_key=settings.MINIO_ACCESS_KEY,
            secret_key=settings.MINIO_SECRET_KEY,
            secure=settings.MINIO_SECURE
        )
        logger.info(f"MinIO client initialized: {settings.MINIO_ENDPOINT}")
    
    async def process_video_summary(self, request: VideoSummaryRequest) -> VideoSummaryResponse:
        """
        MinIO에서 비디오/오디오 파일을 다운받아 STT + LLM 요약 처리
        """
        total_start_time = time.time()
        temp_file_path = None
        
        try:
            logger.info(f"🎥 비디오 요약 처리 시작: {request.video_url}")
            
            # 1. MinIO에서 파일 다운로드
            download_start_time = time.time()
            temp_file_path = await self._download_from_minio(request.video_url)
            minio_download_time = time.time() - download_start_time
            logger.info(f"📥 MinIO 다운로드 완료: {minio_download_time:.2f}s")
            
            # 2. STT 처리 (GMS API Whisper-1 사용)
            stt_start_time = time.time()
            stt_result = await self._process_stt_gms(temp_file_path)
            stt_processing_time = time.time() - stt_start_time
            logger.info(f"🎤 STT 처리 완료: {stt_processing_time:.2f}s")
            
            if not stt_result.strip():
                return VideoSummaryResponse(
                    stt_result="",
                    llm_result="(음성이 감지되지 않았습니다)",
                    processing_times=ProcessingTimes(
                        minio_download_time=round(minio_download_time, 2),
                        stt_processing_time=round(stt_processing_time, 2),
                        llm_processing_time=0.0,
                        total_processing_time=round(time.time() - total_start_time, 2)
                    ),
                    success=True,
                    message="음성이 감지되지 않았습니다."
                )
            
            # 3. LLM 요약 처리 (Stuff 우선, 실패시 Map-Reduce)
            llm_start_time = time.time()
            llm_result, preprocessing_time = await self._process_llm_with_fallback(stt_result)
            llm_processing_time = time.time() - llm_start_time
            logger.info(f"🤖 LLM 요약 완료: {llm_processing_time:.2f}s")
            
            # 4. 처리 시간 계산
            total_processing_time = time.time() - total_start_time
            
            processing_times = ProcessingTimes(
                minio_download_time=round(minio_download_time, 2),
                stt_processing_time=round(stt_processing_time, 2), 
                llm_processing_time=round(llm_processing_time, 2),
                total_processing_time=round(total_processing_time, 2)
            )
            
            logger.info(f"✅ 비디오 요약 완료 (전체 시간: {total_processing_time:.2f}s)")
            
            return VideoSummaryResponse(
                stt_result=stt_result,
                llm_result=llm_result,
                processing_times=processing_times,
                success=True,
                message="비디오 요약이 성공적으로 완료되었습니다."
            )
            
        except Exception as e:
            logger.error(f"❌ 비디오 요약 처리 실패: {e}")
            
            # 실패한 경우라도 처리 시간 정보 제공
            total_processing_time = time.time() - total_start_time
            processing_times = ProcessingTimes(
                minio_download_time=0.0,
                stt_processing_time=0.0,
                llm_processing_time=0.0,
                total_processing_time=round(total_processing_time, 2)
            )
            
            return VideoSummaryResponse(
                stt_result="",
                llm_result="",
                processing_times=processing_times,
                success=False,
                message=f"비디오 요약 처리 중 오류가 발생했습니다: {str(e)}"
            )
            
        finally:
            # 임시 파일 정리
            if temp_file_path and os.path.exists(temp_file_path):
                try:
                    os.remove(temp_file_path)
                    logger.info(f"🗑️ 임시 파일 삭제: {temp_file_path}")
                except Exception as cleanup_error:
                    logger.warning(f"⚠️ 임시 파일 삭제 실패: {cleanup_error}")
    
    async def _download_from_minio(self, url: str) -> str:
        """MinIO URL에서 파일을 다운로드하여 임시 파일로 저장"""
        try:
            # URL 파싱하여 버킷명과 객체명 추출
            parsed_url = urlparse(url)
            path_parts = parsed_url.path.strip('/').split('/', 1)
            
            if len(path_parts) != 2:
                raise ValueError(f"올바르지 않은 MinIO URL 형식: {url}")
            
            bucket_name, object_name = path_parts
            logger.info(f"📂 MinIO에서 다운로드: {bucket_name}/{object_name}")
            
            # 임시 파일 경로 생성
            file_extension = os.path.splitext(object_name)[1]
            temp_file_path = os.path.join(
                tempfile.gettempdir(), 
                f"video_analysis_{uuid.uuid4()}{file_extension}"
            )
            
            # MinIO에서 파일 다운로드
            self.minio_client.fget_object(bucket_name, object_name, temp_file_path)
            
            # 파일 크기 확인
            file_size = os.path.getsize(temp_file_path)
            logger.info(f"📁 파일 다운로드 완료: {file_size:,} bytes")
            
            return temp_file_path
            
        except S3Error as e:
            logger.error(f"MinIO S3 오류: {e}")
            raise HTTPException(status_code=404, detail=f"MinIO에서 파일을 찾을 수 없습니다: {e}")
        except Exception as e:
            logger.error(f"MinIO 다운로드 오류: {e}")
            raise HTTPException(status_code=500, detail=f"파일 다운로드 실패: {e}")
    
    async def _process_stt_gms(self, file_path: str) -> str:
        """GMS API whisper-1을 사용한 STT 처리 (/api/v1/stt-langchain-gms와 동일)"""
        try:
            if not settings.GMS_KEY:
                raise HTTPException(status_code=500, detail="GMS_KEY is not configured")
            
            url = f"{settings.GMS_API_URL}/audio/transcriptions"
            headers = {
                "Authorization": f"Bearer {settings.GMS_KEY}"
            }
            
            # 파일 읽기
            with open(file_path, 'rb') as audio_file:
                file_content = audio_file.read()
                filename = os.path.basename(file_path)
                
                files = {
                    "file": (filename, file_content, "audio/wav")
                }
                data = {
                    "model": "whisper-1"
                }
                
                async with httpx.AsyncClient(timeout=60.0) as client:
                    response = await client.post(url, headers=headers, files=files, data=data)
                    response.raise_for_status()
                    result = response.json()
                    
                return result.get("text", "")
                
        except httpx.RequestError as e:
            logger.error(f"GMS STT 요청 오류: {e}")
            raise HTTPException(status_code=500, detail=f"GMS API 요청 실패: {e}")
        except httpx.HTTPStatusError as e:
            logger.error(f"GMS STT HTTP 오류: {e}")
            raise HTTPException(status_code=e.response.status_code, detail=f"GMS API 오류: {e.response.text}")
        except Exception as e:
            logger.error(f"GMS STT 처리 오류: {e}")
            raise HTTPException(status_code=500, detail=f"STT 처리 실패: {e}")
    
    async def _process_llm_with_fallback(self, text: str) -> tuple[str, float]:
        """LLM 처리 (Stuff 우선, 실패시 Map-Reduce) (/api/v1/stt-langchain-gms와 동일)"""
        try:
            # 1. 먼저 Stuff 방식 시도
            try:
                summary_result, llm_duration = await llm_service.summarize_direct(text)
                preprocessing_time = 0.0
                
                # context_length_exceeded 에러 메시지 체크
                if "context_length_exceeded" in summary_result or "입력 텍스트가 모델이 한 번에 처리하기에는 너무 깁니다" in summary_result:
                    raise Exception("Context length exceeded, fallback to Map-Reduce")
                    
                return summary_result, preprocessing_time
                
            except Exception:
                # 2. Stuff 실패시 Map-Reduce로 폴백
                logger.info("🔄 Stuff 방식 실패, Map-Reduce로 폴백 처리")
                summary_result, preprocessing_duration, llm_duration = await llm_service.summarize_with_langchain(text)
                return summary_result, preprocessing_duration
                
        except Exception as e:
            logger.error(f"LLM 요약 처리 오류: {e}")
            raise HTTPException(status_code=500, detail=f"LLM 요약 처리 실패: {e}")


# 전역 서비스 인스턴스
video_analysis_service = VideoAnalysisService()