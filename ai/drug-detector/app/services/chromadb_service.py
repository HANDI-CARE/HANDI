"""
ChromaDB 관련 유틸리티 함수들
"""
import chromadb
from chromadb.utils import embedding_functions
from fastapi import HTTPException
from typing import Optional
import logging

from app.core.config.config import CHROMADB_HOST, CHROMADB_PORT, CHROMADB_COLLECTION_NAME, EMBEDDING_MODEL_NAME

logger = logging.getLogger(__name__)

# 전역 변수
chroma_client = None
collection = None
embedding_function_instance = None

class KoreanEmbeddingFunction(embedding_functions.EmbeddingFunction):
    def __init__(self, model_name: str):
        try:
            from sentence_transformers import SentenceTransformer
            self.model = SentenceTransformer(model_name)
            print(f"임베딩 모델 '{model_name}' 로드 완료.")
        except Exception as e:
            print(f"임베딩 모델 로드 중 오류 발생: {e}")
            print("pip install sentence-transformers 가 제대로 되었는지 확인해주세요.")
            raise

    def __call__(self, input: chromadb.Documents) -> chromadb.Embeddings:
        embeddings = self.model.encode(input, convert_to_numpy=True).tolist()
        return embeddings

def get_collection_with_embedding(collection_name: str):
    """컬렉션을 가져오는 헬퍼 함수 - 로깅 최소화"""
    global chroma_client, embedding_function_instance
    
    if not chroma_client:
        # ChromaDB 클라이언트 재연결 시도
        try:
            logger.debug(f"ChromaDB 클라이언트 재연결 시도: {CHROMADB_HOST}:{CHROMADB_PORT}")
            chroma_client = chromadb.HttpClient(host=CHROMADB_HOST, port=CHROMADB_PORT)
        except Exception as conn_error:
            raise HTTPException(status_code=500, detail=f"ChromaDB 클라이언트 연결 실패: {str(conn_error)}")
    
    if not embedding_function_instance:
        try:
            logger.debug(f"임베딩 함수 초기화 중: {EMBEDDING_MODEL_NAME}")
            embedding_function_instance = KoreanEmbeddingFunction(EMBEDDING_MODEL_NAME)
        except Exception as embed_error:
            raise HTTPException(status_code=500, detail=f"임베딩 함수 초기화 실패: {str(embed_error)}")
    
    try:
        # 먼저 컬렉션이 존재하는지 확인
        collections = chroma_client.list_collections()
        available_collections = [col.name for col in collections]
        logger.debug(f"사용 가능한 컬렉션: {available_collections}")
        
        if collection_name not in available_collections:
            raise HTTPException(
                status_code=404, 
                detail=f"컬렉션 '{collection_name}'이 존재하지 않습니다. 사용 가능한 컬렉션: {available_collections}"
            )
        
        # 컬렉션 가져오기
        retrieved_collection = chroma_client.get_collection(
            name=collection_name,
            embedding_function=embedding_function_instance
        )
        
        return retrieved_collection
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"컬렉션 조회 중 오류 발생: {str(e)}")

def init_chromadb():
    """ChromaDB 초기화"""
    global chroma_client, collection, embedding_function_instance
    
    try:
        chroma_client = chromadb.HttpClient(host=CHROMADB_HOST, port=CHROMADB_PORT)
        
        # 연결 테스트를 위해 컬렉션 목록 조회
        collections = chroma_client.list_collections()
        collection_names = [col.name for col in collections]
        
        # 탐지된 컬렉션 로깅
        if collection_names:
            logger.info(f"✅ ChromaDB 연결 테스트 완료 - 탐지된 컬렉션: {', '.join(collection_names)}")
        else:
            logger.info("✅ ChromaDB 연결 테스트 완료 - 컬렉션 없음")
        
        # 임베딩 함수 초기화
        embedding_function_instance = KoreanEmbeddingFunction(EMBEDDING_MODEL_NAME)
        
        # 컬렉션 연결
        if CHROMADB_COLLECTION_NAME in collection_names:
            collection = chroma_client.get_collection(
                name=CHROMADB_COLLECTION_NAME,
                embedding_function=embedding_function_instance
            )
        else:
            collection = None
            
        return True
        
    except Exception as e:
        logger.warning(f"ChromaDB 연결 실패: {e}")
        chroma_client = None
        collection = None
        embedding_function_instance = None
        return False