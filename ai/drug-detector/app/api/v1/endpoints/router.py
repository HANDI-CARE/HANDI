"""
웹 페이지 라우터
"""
from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates

router = APIRouter()
templates = Jinja2Templates(directory="templates")

@router.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """메인 페이지 - 이미지 업로드 인터페이스"""
    return templates.TemplateResponse("index.html", {"request": request})

@router.get("/result", response_class=HTMLResponse)
async def result_page(request: Request):
    """결과 페이지 - 약품 탐지 결과 표시"""
    return templates.TemplateResponse("result.html", {"request": request})