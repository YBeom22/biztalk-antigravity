from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from routers import convert

app = FastAPI(title="업무 말투 변환기 API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(convert.router, prefix="/api")

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

# STEP 3 프론트엔드 정적 리소스(css, js)가 존재할 때 마운트
for _subdir in ("css", "js"):
    _subdir_path = FRONTEND_DIR / _subdir
    if _subdir_path.is_dir():
        app.mount(f"/{_subdir}", StaticFiles(directory=_subdir_path), name=_subdir)


@app.get("/health")
def health_check() -> dict[str, str]:
    """서버 상태 확인 엔드포인트."""
    return {"status": "ok"}


@app.get("/", response_model=None)
def serve_index():
    """프론트엔드 index.html 정적 페이지 라우팅."""
    index_file = FRONTEND_DIR / "index.html"
    if index_file.is_file():
        return FileResponse(index_file)
    return JSONResponse({"message": "업무 말투 변환기 백엔드 서버가 실행 중입니다. (/docs 참고)"})
