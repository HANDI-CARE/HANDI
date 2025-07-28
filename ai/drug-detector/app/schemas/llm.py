"""
LLM 관련 Pydantic 모델들
"""
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from app.core.config.config import MAX_TOKENS_DEFAULT, TEMPERATURE_DEFAULT


class HealthResponse(BaseModel):
    """상태 확인 응답 모델"""
    status: str = Field(..., description="서비스 상태")
    model_loaded: bool = Field(..., description="모델 로드 상태")
    model_name: str = Field(..., description="로드된 모델명")
    model_path: Optional[str] = Field(None, description="모델 파일 경로")
    config: Dict[str, Any] = Field(..., description="현재 설정 정보")

class DrugAnalysisRequest(BaseModel):
    """약물 분석 요청 모델"""
    drug_data: List[Dict[str, Any]] = Field(
        ..., 
        description="탐지된 약물 데이터 배열",
        example=[
            {
                "id": "202106092",
                "score": 0.8716,
                "품목명": "타이레놀정",
                "상세내용": "아세트아미노펜",
                "용량": "500밀리그람",
                "원본품목명": "타이레놀정500밀리그람(아세트아미노펜)",
                "업소명": "한국존슨앤드존슨판매(유)",
                "성상": "흰색의장방형필름코팅정제",
                "의약품제형": "장방형"
            }
        ]
    )

class WarningResponse(BaseModel):
    """약물 경고 응답 모델"""
    warning_text: str = Field(..., description="생성된 약물 복용 주의사항")
    model_used: str = Field(..., description="사용된 모델명")
    tokens_used: int = Field(..., description="사용된 토큰 수")

class ServiceInfo(BaseModel):
    """서비스 정보 모델"""
    service_name: str
    version: str
    model: str
    endpoints: List[str]
    documentation: Dict[str, str]
