"""
약물 관련 Pydantic 모델들
"""
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class DrugInfo(BaseModel):
    id: str
    score: float
    품목명: Optional[str] = None  # 파싱된 깔끔한 품목명
    상세내용: Optional[str] = None  # 괄호 안 내용
    용량: Optional[str] = None  # 용량 정보
    원본품목명: Optional[str] = None  # 원본 품목명
    업소명: Optional[str] = None
    성상: Optional[str] = None
    의약품제형: Optional[str] = None
    metadata: Dict[str, Any]

class SearchResponse(BaseModel):
    query: str
    results: List[DrugInfo]
    total_found: int

class SearchRequest(BaseModel):
    query: str
    limit: Optional[int] = 5

class CollectionInfo(BaseModel):
    name: str
    count: int
    accessible: bool

class HealthCheckResponse(BaseModel):
    status: str
    chromadb_connected: bool
    collections: List[CollectionInfo]
    total_collections: int
    message: str

class CountResponse(BaseModel):
    collection_name: str
    total_count: int

class OCRDrugDetectionResponse(BaseModel):
    ocr_text: str
    detected_words: List[str] = []  # result.html에서 기대하는 필드
    drug_candidates: List[DrugInfo]  # result.html에서 기대하는 필드명
    best_match: Optional[DrugInfo]
    detection_summary: str

