"""
애플리케이션 설정 및 환경변수 관리
"""
import os
from typing import Optional
from dotenv import load_dotenv

# 환경 변수 로드 (조용히)
load_dotenv()

# ChromaDB 설정
CHROMADB_HOST = os.getenv("CHROMADB_HOST", "localhost")
CHROMADB_PORT = int(os.getenv("CHROMADB_PORT", "8000"))
CHROMADB_COLLECTION_NAME = os.getenv("CHROMADB_COLLECTION_NAME", "drug_information")
EMBEDDING_MODEL_NAME = os.getenv("EMBEDDING_MODEL_NAME", "upskyy/bge-m3-korean")

# Google Vision API 설정
GOOGLE_VISION_API_KEY = os.getenv("GOOGLE_VISION_API_KEY")
DRUG_DETECTION_THRESHOLD = float(os.getenv("DRUG_DETECTION_THRESHOLD", 0.7))

# Gemma 모델 설정
GEMMA_REPO_ID = "MaziyarPanahi/gemma-3-1b-it-GGUF"
GEMMA_MODEL_FILENAME = "gemma-3-1b-it.Q4_K_M.gguf"
GEMMA_LOCAL_MODEL_DIR = "gemma-3-1b-it-GGUF"

# Llama-3.2 Korean Bllossom 모델 설정
LLAMA_MODEL_FILENAME = "llama-3.2-Korean-Bllossom-3B-gguf-Q4_K_M.gguf"
LLAMA_LOCAL_MODEL_DIR = "llama-3.2-Korean-Bllossom-3B-gguf-Q4_K_M"

# 공통 설정
BACKUP_MODEL_DIR = "models"

# LLM 설정
MAX_GPU_LAYERS = int(os.getenv("MAX_GPU_LAYERS", "-1"))
CONTEXT_SIZE = int(os.getenv("CONTEXT_SIZE", "4096"))
N_BATCH = int(os.getenv("N_BATCH", "512"))
N_THREADS = int(os.getenv("N_THREADS", "8"))

# LLM API 기본값
MAX_TOKENS_DEFAULT = 512
TEMPERATURE_DEFAULT = 0.7

# 프로젝트 메타데이터
PROJECT_NAME = "Drug Information & AI Chat API"
VERSION = "2.0.0"
DESCRIPTION = "약제 정보 검색 및 LLM 분석 통합 API"