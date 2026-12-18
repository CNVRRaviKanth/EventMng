from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import CORS_ORIGINS, UPLOADS_DIR
from app.core.database import Base, SessionLocal, engine
from app.models import models  # noqa: F401
from app.routers import admin, auth, bookings, events, notifications, organizer, wishlist
from app.store.db_seed import seed_database


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="EventMng API",
    description="FastAPI + PostgreSQL (SQLAlchemy) backend for EventMng.",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)
app.include_router(wishlist.router)
app.include_router(notifications.router)
app.include_router(organizer.router)
app.include_router(admin.router)


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "EventMng FastAPI"}
