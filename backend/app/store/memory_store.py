import threading
import uuid
from datetime import datetime, timezone

from passlib.context import CryptContext

from app.store.seed_data import (
    SEED_BOOKINGS,
    SEED_CATEGORIES,
    SEED_COUPONS,
    SEED_EVENTS,
    SEED_NOTIFICATIONS,
    SEED_REPORTS,
    SEED_REVIEWS,
    SEED_USERS,
    SEED_WISHLISTS,
    clone_seed,
)

_pwd_ctx = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


class MemoryStore:
    """Thread-safe in-memory data store (drop-in placeholder before PostgreSQL)."""

    def __init__(self):
        self.lock = threading.RLock()
        self.users = []
        self.categories = []
        self.events = []
        self.coupons = []
        self.bookings = []
        self.wishlists = {}
        self.reviews = []
        self.notifications = []
        self.reports = []
        self.reset()

    def reset(self):
        with self.lock:
            self.users = clone_seed(SEED_USERS)
            for u in self.users:
                u["password_hash"] = _pwd_ctx.hash(u.pop("password"))
            self.categories = clone_seed(SEED_CATEGORIES)
            self.events = clone_seed(SEED_EVENTS)
            self.coupons = clone_seed(SEED_COUPONS)
            self.bookings = clone_seed(SEED_BOOKINGS)
            self.wishlists = clone_seed(SEED_WISHLISTS)
            self.reviews = clone_seed(SEED_REVIEWS)
            self.notifications = clone_seed(SEED_NOTIFICATIONS)
            self.reports = clone_seed(SEED_REPORTS)

    @staticmethod
    def generate_id(prefix: str) -> str:
        return f"{prefix}-{uuid.uuid4().hex[:8]}"

    @staticmethod
    def now_iso() -> str:
        return datetime.now(timezone.utc).isoformat()


store = MemoryStore()
