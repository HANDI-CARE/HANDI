"""
LLM 관련 유틸리티 함수들
"""
import os
from typing import Optional, Dict
from fastapi import HTTPException
from llama_cpp import Llama
from huggingface_hub import hf_hub_download

from app.core.config.config import (
    GEMMA_REPO_ID, GEMMA_MODEL_FILENAME, GEMMA_LOCAL_MODEL_DIR,
    MAX_GPU_LAYERS, CONTEXT_SIZE, N_BATCH, N_THREADS
)

# 전역 LLM 인스턴스들
llm_instances: Dict[str, Optional[Llama]] = {
    "gemma": None
}


def find_local_model(model_type: str) -> Optional[str]:
    """로컬에서 모델 파일을 찾습니다."""
    if model_type == "gemma":
        paths_to_check = [
            os.path.join(GEMMA_LOCAL_MODEL_DIR, GEMMA_MODEL_FILENAME),
            GEMMA_MODEL_FILENAME
        ]
    else:
        return None
    
    for path in paths_to_check:
        if os.path.exists(path):
            return os.path.abspath(path)
    
    return None

def download_model_if_needed(model_type: str) -> str:
    """필요시 모델을 다운로드합니다."""
    if model_type != "gemma":
        raise ValueError(f"다운로드는 Gemma 모델만 지원됩니다. 요청된 모델: {model_type}")
    
    # 먼저 로컬에서 찾기
    local_path = find_local_model(model_type)
    if local_path:
        return local_path
    
    # 로컬에 없으면 다운로드
    try:
        os.makedirs(GEMMA_LOCAL_MODEL_DIR, exist_ok=True)
        
        downloaded_path = hf_hub_download(
            repo_id=GEMMA_REPO_ID,
            filename=GEMMA_MODEL_FILENAME,
            local_dir=GEMMA_LOCAL_MODEL_DIR,
            local_dir_use_symlinks=False
        )
        
        return downloaded_path
        
    except Exception as e:
        raise Exception(f"모델 다운로드 실패: {str(e)}")

def get_llm(model_type: str = "gemma") -> Llama:
    """LLM 인스턴스를 가져옵니다."""
    if model_type not in llm_instances:
        raise HTTPException(
            status_code=400,
            detail=f"지원되지 않는 모델 타입: {model_type}. 지원 모델: {list(llm_instances.keys())}"
        )
    
    if llm_instances[model_type] is None:
        raise HTTPException(
            status_code=503,
            detail=f"{model_type.upper()} 모델이 로드되지 않았습니다. 모델 파일이 있는지 확인해주세요."
        )
    
    return llm_instances[model_type]

def init_llm_models():
    """LLM 모델들을 초기화합니다."""
    import logging
    logger = logging.getLogger(__name__)
    global llm_instances
    
    models_loaded = []
    models_failed = []
    
    # 1. Gemma 모델 로딩
    try:
        gemma_model_path = download_model_if_needed("gemma")
        
        # Gemma 모델 로딩 (로그 억제)
        import sys
        from io import StringIO
        
        original_stderr = sys.stderr
        sys.stderr = StringIO()
        try:
            gemma_llm = Llama(
                model_path=gemma_model_path,
                n_gpu_layers=MAX_GPU_LAYERS,
                n_ctx=CONTEXT_SIZE,
                n_batch=N_BATCH,
                n_threads=N_THREADS,
                verbose=False,
                chat_format="gemma",
                use_mlock=True,
                use_mmap=True,
                logits_all=False,
            )
        finally:
            sys.stderr = original_stderr
        
        # 모델 연결 테스트
        test_response = gemma_llm.create_completion(
            prompt="test",
            max_tokens=1,
            temperature=0.1
        )
        if test_response and 'choices' in test_response:
            llm_instances["gemma"] = gemma_llm
            logger.info("✅ AI Model 로딩 완료")
            models_loaded.append("Gemma-3.1b")
        else:
            raise Exception("모델 연결 테스트 실패")
        
    except Exception as e:
        logger.error(f"❌ ㄴ Gemma 모델 로딩 실패: {e}")
        llm_instances["gemma"] = None
        models_failed.append("Gemma-3.1b")
    
    
    
    # 최소 하나의 모델은 로드되어야 함
    if not models_loaded:
        raise Exception("모든 모델 로딩 실패")
    
    return True


def cleanup_llm_models():
    """LLM 모델들을 정리합니다."""
    global llm_instances
    llm_instances["gemma"] = None