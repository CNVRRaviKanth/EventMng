import os
import tempfile
import unittest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.main import app
from app.store.db_seed import seed_database


class TestEventMngAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._tmp_dir = tempfile.TemporaryDirectory()
        db_path = os.path.join(cls._tmp_dir.name, "test_eventmng.db")
        cls.engine = create_engine(
            f"sqlite:///{db_path}", connect_args={"check_same_thread": False}
        )
        cls.TestingSessionLocal = sessionmaker(
            autocommit=False, autoflush=False, bind=cls.engine
        )

        def override_get_db():
            db = cls.TestingSessionLocal()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_get_db

    @classmethod
    def tearDownClass(cls):
        app.dependency_overrides.clear()
        cls.engine.dispose()
        cls._tmp_dir.cleanup()

    def setUp(self):
        Base.metadata.drop_all(bind=self.engine)
        Base.metadata.create_all(bind=self.engine)
        db = self.TestingSessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()
        self.client = TestClient(app)

    def _login(
        self, identifier: str, password: str = "password123", expected_role: str | None = None
    ) -> str:
        payload = {"identifier": identifier, "password": password}
        if expected_role:
            payload["expected_role"] = expected_role
        res = self.client.post("/api/auth/login", json=payload)
        self.assertEqual(res.status_code, 200, res.text)
        return res.json()["access_token"]

    def _auth_header(self, token: str) -> dict:
        return {"Authorization": f"Bearer {token}"}

    def test_health_and_categories(self):
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "ok")

        cats = self.client.get("/api/categories")
        self.assertEqual(cats.status_code, 200)
        self.assertGreaterEqual(len(cats.json()), 6)

    def test_auth_login_roles_and_register(self):
        admin_token = self._login("Admin", expected_role="admin")
        me = self.client.get("/api/auth/me", headers=self._auth_header(admin_token))
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["name"], "Admin")

        mismatch = self.client.post(
            "/api/auth/login",
            json={
                "identifier": "attendee@eventmng.com",
                "password": "password123",
                "expected_role": "admin",
            },
        )
        self.assertEqual(mismatch.status_code, 403)

        reg = self.client.post(
            "/api/auth/register",
            json={
                "name": "Rohan Verma",
                "email": "rohan@example.com",
                "password": "secret123",
                "role": "attendee",
            },
        )
        self.assertEqual(reg.status_code, 200)
        self.assertEqual(reg.json()["user"]["role"], "attendee")

        dup = self.client.post(
            "/api/auth/register",
            json={
                "name": "Rohan 2",
                "email": "rohan@example.com",
                "password": "secret123",
                "role": "attendee",
            },
        )
        self.assertEqual(dup.status_code, 400)

    def test_event_discovery_filters(self):
        res = self.client.get("/api/events", params={"location": "Bengaluru"})
        self.assertEqual(res.status_code, 200)
        events = res.json()
        self.assertTrue(len(events) >= 1)
        self.assertTrue(all(e["location"] == "Bengaluru" for e in events))

        under500 = self.client.get("/api/events", params={"price_filter": "under500"})
        self.assertEqual(under500.status_code, 200)
        self.assertTrue(len(under500.json()) >= 1)

    def test_organizer_create_and_admin_approval_flow(self):
        org_token = self._login("organizer@eventmng.com", expected_role="organizer")
        admin_token = self._login("Admin", expected_role="admin")

        create_res = self.client.post(
            "/api/events",
            headers=self._auth_header(org_token),
            json={
                "title": "Bengaluru Rooftop Acoustic Night",
                "description": "Live unplugged indie bands in Indiranagar.",
                "category_id": "cat-music",
                "date": "2027-02-10",
                "time": "19:00",
                "end_time": "22:30",
                "location": "Bengaluru",
                "venue": "Indiranagar Rooftop",
                "tiers": [
                    {"name": "Regular", "price": 499, "total_seats": 50},
                    {"name": "VIP", "price": 1299, "total_seats": 10},
                ],
            },
        )
        self.assertEqual(create_res.status_code, 201, create_res.text)
        ev_id = create_res.json()["id"]
        self.assertEqual(create_res.json()["status"], "pending")

        public_ids = [e["id"] for e in self.client.get("/api/events").json()]
        self.assertNotIn(ev_id, public_ids)

        approve_res = self.client.post(
            f"/api/admin/events/{ev_id}/approve",
            headers=self._auth_header(admin_token),
        )
        self.assertEqual(approve_res.status_code, 200)
        self.assertEqual(approve_res.json()["status"], "approved")

        public_ids_after = [e["id"] for e in self.client.get("/api/events").json()]
        self.assertIn(ev_id, public_ids_after)

    def test_booking_coupon_and_cancellation_restores_seats(self):
        att_token = self._login("attendee@eventmng.com", expected_role="attendee")

        ev_before = self.client.get("/api/events/evt-1").json()
        vip_before = next(t for t in ev_before["tiers"] if t["name"] == "VIP")
        self.assertEqual(vip_before["booked_seats"], 18)

        coupon_res = self.client.post(
            "/api/coupons/validate",
            json={"code": "WELCOME10", "subtotal": 5998},
        )
        self.assertTrue(coupon_res.json()["valid"])

        book_res = self.client.post(
            "/api/bookings",
            headers=self._auth_header(att_token),
            json={
                "event_id": "evt-1",
                "tier_name": "VIP",
                "quantity": 2,
                "coupon_code": "WELCOME10",
                "payment_method": "UPI",
            },
        )
        self.assertEqual(book_res.status_code, 201, book_res.text)
        booking = book_res.json()
        self.assertEqual(booking["status"], "confirmed")
        self.assertAlmostEqual(booking["total_paid"], 5398.2, places=2)

        ev_mid = self.client.get("/api/events/evt-1").json()
        vip_mid = next(t for t in ev_mid["tiers"] if t["name"] == "VIP")
        self.assertEqual(vip_mid["booked_seats"], 20)

        cancel_res = self.client.post(
            f"/api/bookings/{booking['id']}/cancel",
            headers=self._auth_header(att_token),
        )
        self.assertEqual(cancel_res.status_code, 200)
        self.assertEqual(cancel_res.json()["status"], "cancelled")

        ev_after = self.client.get("/api/events/evt-1").json()
        vip_after = next(t for t in ev_after["tiers"] if t["name"] == "VIP")
        self.assertEqual(vip_after["booked_seats"], 18)

    def test_wishlist_reviews_notifications_and_admin_moderation(self):
        att_token = self._login("attendee@eventmng.com", expected_role="attendee")
        admin_token = self._login("Admin", expected_role="admin")

        wl = self.client.post("/api/wishlist/evt-3", headers=self._auth_header(att_token))
        self.assertEqual(wl.status_code, 200)
        self.assertTrue(wl.json()["saved"])

        rev = self.client.post(
            "/api/events/evt-3/reviews",
            headers=self._auth_header(att_token),
            json={"rating": 5, "comment": "Amazing coffee tasting!"},
        )
        self.assertEqual(rev.status_code, 201)

        notifs = self.client.get("/api/notifications", headers=self._auth_header(att_token))
        self.assertEqual(notifs.status_code, 200)
        self.assertGreaterEqual(len(notifs.json()), 1)

        stats = self.client.get("/api/admin/stats", headers=self._auth_header(admin_token))
        self.assertEqual(stats.status_code, 200)
        self.assertIn("total_revenue", stats.json())

        del_in_use = self.client.delete(
            "/api/admin/categories/cat-music",
            headers=self._auth_header(admin_token),
        )
        self.assertEqual(del_in_use.status_code, 400)


if __name__ == "__main__":
    unittest.main()
