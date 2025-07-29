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

class MedicineTotalDTO(BaseModel):
    """약물 상세 정보 DTO"""
    품목명: str = Field(..., description="품목명")
    상세내용: str = Field(..., description="상세내용")
    용량: str = Field(..., description="용량")
    업소명: str = Field(..., description="업소명")
    성상: str = Field(..., description="성상")
    의약품제형: str = Field(..., description="의약품제형")
    큰제품이미지: str = Field(..., description="큰제품이미지")
    분류명: str = Field(..., description="분류명")
    제형코드명: str = Field(..., description="제형코드명")
    크기두께: str = Field(..., description="크기두께")
    노인_위험_약물_결과: Optional[Dict[str, Any]] = Field(None, description="노인 위험 약물 검색 결과")
    노인_위험_성분_결과: Optional[List[Dict[str, Any]]] = Field(None, description="노인 위험 성분 검색 결과")
    의약품_상세_정보: Optional[Dict[str, Any]] = Field(None, description="의약품 상세 정보")

class OCRDrugDetectionResponse(BaseModel):
    ocr_text: str
    drug_candidates: List[MedicineTotalDTO]

