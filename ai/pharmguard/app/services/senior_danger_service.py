"""
고령자 위험 약물 서비스 - 한국어 임베딩 모델 전용
"""
import chromadb
from chromadb.utils import embedding_functions
from app.core.config.config import CHROMADB_HOST, CHROMADB_PORT, EMBEDDING_MODEL_NAME

# 글로벌 변수로 임베딩 함수 인스턴스 저장 (중복 로딩 방지)
_korean_embedding_function = None

class KoreanEmbeddingFunction(embedding_functions.EmbeddingFunction):
    """한국어 최적화 임베딩 함수"""
    def __init__(self, model_name: str):
        try:
            from sentence_transformers import SentenceTransformer
            self.model = SentenceTransformer(model_name)
            print(f"✅ 한국어 임베딩 모델 '{model_name}' 로드 완료")
        except Exception as e:
            raise Exception(f"임베딩 모델 로드 실패: {e}")

    def __call__(self, input: chromadb.Documents) -> chromadb.Embeddings:
        embeddings = self.model.encode(input, convert_to_numpy=True).tolist()
        return embeddings

def get_korean_embedding_function():
    """한국어 임베딩 함수 싱글톤 패턴으로 반환"""
    global _korean_embedding_function
    if _korean_embedding_function is None:
        _korean_embedding_function = KoreanEmbeddingFunction(EMBEDDING_MODEL_NAME)
    return _korean_embedding_function

def get_chromadb_client():
    """ChromaDB 클라이언트 연결"""
    return chromadb.HttpClient(host=CHROMADB_HOST, port=CHROMADB_PORT)

def create_senior_danger_collection():
    """고령자 위험 약물 컬렉션 생성 (한국어 임베딩 사용)"""
    client = get_chromadb_client()
    embedding_function = get_korean_embedding_function()
    
    # 기존 컬렉션 삭제
    try:
        client.delete_collection("senior_danger_medicine")
        print("✅ 기존 컬렉션 삭제 완료")
    except:
        pass
    
    # 새 컬렉션 생성
    collection = client.create_collection(
        name="senior_danger_medicine",
        embedding_function=embedding_function,
        metadata={"hnsw:space": "cosine"}
    )
    print("✅ 새 컬렉션 생성 완료 (한국어 임베딩 사용)")
    return collection

def get_senior_danger_collection():
    """고령자 위험 약물 컬렉션 반환 (한국어 임베딩 사용)"""
    client = get_chromadb_client()
    embedding_function = get_korean_embedding_function()
    
    return client.get_collection(
        "senior_danger_medicine", 
        embedding_function=embedding_function
    )

def get_senior_danger_ingredient_collection():
    """고령자 위험 약물 성분 컬렉션 반환 (한국어 임베딩 사용)"""
    client = get_chromadb_client()
    embedding_function = get_korean_embedding_function()
    
    return client.get_collection(
        "senior_danger_ingredient", 
        embedding_function=embedding_function
    )