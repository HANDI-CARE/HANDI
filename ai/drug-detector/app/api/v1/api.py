"""
API v1 라우터 통합
"""
from fastapi import APIRouter

from app.api.v1.endpoints import router, drug, llm

api_router = APIRouter()

# 각 엔드포인트별 라우터 등록
api_router.include_router(router.router, tags=["🚀Router"])
api_router.include_router(drug.router, tags=["💊 ChromaDB"])
api_router.include_router(llm.router, tags=["🤖 LLM Info", "📊 LLM Drug Analysis"])