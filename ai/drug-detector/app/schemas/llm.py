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

class DrugInfoAnalysisRequest(BaseModel):
    """약물 정보 분석 요청 모델"""
    drug_candidates: List[Dict[str, Any]] = Field(
        ..., 
        description="get-all-info-from-image API에서 반환된 drug_candidates 데이터",
        example=[
            {
                "품목명": "타가틴정",
                "상세내용": "시메티딘",
                "용량": "",
                "업소명": "위더스제약(주)",
                "성상": "이약은연녹색의원형정제이다.",
                "의약품제형": "원형",
                "큰제품이미지": "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                "분류명": "소화성궤양용제",
                "제형코드명": "나정",
                "크기두께": "4.7",
                "노인_위험_약물_결과": None,
                "노인_위험_성분_결과": None,
                "의약품_상세_정보": {
                    "id": "12345",
                    "score": 0.95,
                    "품목명": "타가틴정",
                    "용량": "200mg",
                    "제품명": "타가틴정",
                    "용법및용량": "1일 2-4회, 1회 1정씩 복용",
                    "함량": "200mg",
                    "성분": "시메티딘",
                    "복약정보": "식후 복용, 위장장애 시 주의",
                    "효능및효과": "위궤양, 십이지장궤양 치료"
                }
            }
        ]
    )
    max_tokens: Optional[int] = Field(8192, description="최대 생성 토큰 수")
    temperature: Optional[float] = Field(0.3, description="생성 온도 (0.0-1.0)")

class DrugInfoAnalysisResponse(BaseModel):
    """약물 정보 분석 응답 모델"""
    analysis_result: str = Field(..., description="LLM이 생성한 약물 정보 분석 결과 (JSON 형태)")
    model_used: str = Field(..., description="사용된 모델명")
    tokens_used: int = Field(..., description="사용된 토큰 수")
    processing_time: float = Field(..., description="처리 시간 (초)")

class DrugInfoAnalysisFromImageResponse(BaseModel):
    """이미지에서 약물 정보 분석 응답 모델"""
    drug_candidates: List[Dict[str, Any]] = Field(..., description="탐지된 약물 후보들 (Spring 호환 형태)")
    analysis_result: str = Field(..., description="LLM이 생성한 약물 정보 분석 결과 (JSON 형태)")
    model_used: str = Field(..., description="사용된 모델명")
    tokens_used: int = Field(..., description="사용된 토큰 수")
    processing_time: float = Field(..., description="처리 시간 (초)")

