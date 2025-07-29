"""
고령자 위험 약물 관련 데이터 스키마
"""
from pydantic import BaseModel, Field
from typing import Optional, List

class SeniorDangerSearchRequest(BaseModel):
    """고령자 위험 약물 검색 요청"""
    name: str = Field(..., description="검색할 약물명", example="자이프렉사정")
    capacity: Optional[str] = Field(None, description="용량 (선택사항)", example="2.5밀리그램")

class SeniorDangerIngredientSearchRequest(BaseModel):
    """고령자 위험 약물 성분 검색 요청"""
    name: str = Field(..., description="검색할 성분명", example="퀴누프라민")

class SeniorDangerSearchResult(BaseModel):
    """고령자 위험 약물 검색 결과"""
    id: str = Field(..., description="제품 ID")
    similarity: float = Field(..., description="품목명 유사도 점수 (0-1)")
    dosage_score: float = Field(..., description="용량 매칭 점수 (0-1)")
    final_score: float = Field(..., description="최종 점수 (유사도 + 용량)")
    품목명: str = Field(..., description="파싱된 품목명")
    상세내용: str = Field(..., description="괄호 안 상세내용")
    용량: str = Field(..., description="추출된 용량")
    성분명: str = Field(..., description="약물 성분명")
    성분코드: str = Field(..., description="성분코드")
    업체명: str = Field(..., description="제조 업체명")
    공고번호: str = Field(..., description="공고번호")
    급여구분: str = Field(..., description="급여구분")
    약품상세정보: str = Field(..., description="약품상세정보")

class SeniorDangerIngredientSearchResult(BaseModel):
    """고령자 위험 약물 성분 검색 결과"""
    id: str = Field(..., description="성분 코드")
    similarity: float = Field(..., description="성분명 유사도 점수 (0-1)")
    final_score: float = Field(..., description="최종 점수")
    DUR성분명: str = Field(..., description="DUR성분명")
    DUR성분명영문: str = Field(..., description="DUR성분명영문")
    복합제: str = Field(..., description="복합제")
    관계성분: str = Field(..., description="관계성분")
    금기내용: str = Field(..., description="금기내용")

class SeniorDangerSearchResponse(BaseModel):
    """고령자 위험 약물 검색 응답"""
    status: str = Field(..., description="응답 상태")
    query: SeniorDangerSearchRequest = Field(..., description="검색 쿼리")
    results: List[SeniorDangerSearchResult] = Field(..., description="검색 결과 목록")
    total_found: int = Field(..., description="찾은 결과 총 개수")

class SeniorDangerIngredientSearchResponse(BaseModel):
    """고령자 위험 약물 성분 검색 응답"""
    status: str = Field(..., description="응답 상태")
    query: SeniorDangerIngredientSearchRequest = Field(..., description="검색 쿼리")
    results: List[SeniorDangerIngredientSearchResult] = Field(..., description="검색 결과 목록")
    total_found: int = Field(..., description="찾은 결과 총 개수")

class SeniorDangerCountResponse(BaseModel):
    """고령자 위험 약물 개수 응답"""
    status: str = Field(..., description="응답 상태")
    collection_name: str = Field(..., description="컬렉션 이름")
    count: int = Field(..., description="데이터 개수")

class SeniorDangerHealthResponse(BaseModel):
    """고령자 위험 약물 서비스 상태 응답"""
    status: str = Field(..., description="서비스 상태")
    service: str = Field(..., description="서비스 이름")
    chromadb_connection: str = Field(..., description="ChromaDB 연결 상태")
    collection_exists: bool = Field(..., description="컬렉션 존재 여부")
    data_count: int = Field(..., description="데이터 개수")