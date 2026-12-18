import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")

IS_VERCEL = bool(os.getenv("VERCEL"))
UPLOADS_DIR = Path("/tmp/uploads") if IS_VERCEL else (BASE_DIR / "uploads")
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)


def _normalize_database_url(url: str) -> str:
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+psycopg://", 1)
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+psycopg://", 1)
    return url


_raw_db_url = (
    os.getenv("DATABASE_URL")
    or os.getenv("POSTGRES_URL")
    or "postgresql+psycopg://postgres:postgres@localhost:5432/eventmng"
)
DATABASE_URL = _normalize_database_url(_raw_db_url)

SECRET_KEY = os.getenv("EVENTMNG_SECRET_KEY", "eventmng-dev-secret-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

_extra_origins = [
    o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()
]
_vercel_url = os.getenv("VERCEL_URL")
if _vercel_url:
    _extra_origins.append(f"https://{_vercel_url}")

CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    *_extra_origins,
]
