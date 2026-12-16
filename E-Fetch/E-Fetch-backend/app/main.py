import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.v1.router import api_router
from app.config import settings

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    chroma_path = Path(settings.chroma_persist_dir)
    chroma_path.mkdir(parents=True, exist_ok=True)
    logger.info("ChromaDB persist directory: %s", chroma_path.resolve())
    logger.info(
        "CORS allow_origins: %s | allow_origin_regex: %s",
        settings.cors_origins,
        settings.cors_origin_regex,
    )
    yield


app = FastAPI(title="E-Fetch API", version="0.3.0", lifespan=lifespan)

_cors_kwargs: dict = {
    "allow_origins": settings.cors_origins,
    "allow_credentials": True,
    "allow_methods": ["*"],
    "allow_headers": ["*"],
}
if settings.cors_origin_regex:
    _cors_kwargs["allow_origin_regex"] = settings.cors_origin_regex

app.add_middleware(CORSMiddleware, **_cors_kwargs)

app.include_router(api_router, prefix=settings.api_v1_prefix)

_static_dir = Path(__file__).resolve().parent.parent / "static"
if _static_dir.is_dir():
    app.mount("/static", StaticFiles(directory=_static_dir), name="static")


@app.get("/health")
def health():
    return {"status": "ok"}
