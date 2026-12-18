from copy import deepcopy

SEED_USERS = [
    {
        "id": "u-att-1",
        "name": "Aarav Sharma",
        "email": "attendee@eventmng.com",
        "password": "password123",
        "role": "attendee",
        "status": "active",
        "organization": "",
        "created_at": "2026-10-12T10:00:00Z",
    },
    {
        "id": "u-att-2",
        "name": "Maya Lin",
        "email": "maya@eventmng.com",
        "password": "password123",
        "role": "attendee",
        "status": "active",
        "organization": "",
        "created_at": "2026-10-18T14:20:00Z",
    },
    {
        "id": "u-org-1",
        "name": "Elena Vance",
        "email": "organizer@eventmng.com",
        "password": "password123",
        "role": "organizer",
        "status": "active",
        "organization": "Horizon Live Productions",
        "created_at": "2026-09-05T09:15:00Z",
    },
    {
        "id": "u-org-2",
        "name": "Marcus Cole",
        "email": "marcus@eventmng.com",
        "password": "password123",
        "role": "organizer",
        "status": "active",
        "organization": "Pulse Tech Collective",
        "created_at": "2026-09-22T11:30:00Z",
    },
    {
        "id": "u-adm-1",
        "name": "Admin",
        "email": "admin@eventmng.com",
        "password": "password123",
        "role": "admin",
        "status": "active",
        "organization": "",
        "created_at": "2026-08-01T08:00:00Z",
    },
]

SEED_CATEGORIES = [
    {"id": "cat-music", "name": "Music & Concerts", "color": "#FF6B5B"},
    {"id": "cat-tech", "name": "Tech & Workshops", "color": "#2A9D8F"},
    {"id": "cat-food", "name": "Food & Drink", "color": "#D98A1B"},
    {"id": "cat-arts", "name": "Arts & Culture", "color": "#7B61FF"},
    {"id": "cat-business", "name": "Business & Networking", "color": "#3A7CA5"},
    {"id": "cat-wellness", "name": "Sports & Wellness", "color": "#E05A47"},
]

SEED_EVENTS = [
    {
        "id": "evt-1",
        "title": "Neon Horizon Indie Music Festival",
        "description": (
            "An open-air evening of indie synth-pop, acoustic sets, and curated artisan food "
            "stalls under the city skyline. Experience three stages of live performances with "
            "immersive lighting installations."
        ),
        "category_id": "cat-music",
        "organizer_id": "u-org-1",
        "date": "2026-12-20",
        "time": "18:00",
        "end_time": "23:00",
        "location": "Mumbai",
        "venue": "Jio World Garden, Bandra Kurla Complex",
        "banner_url": "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80",
        "status": "approved",
        "rejection_reason": "",
        "tiers": [
            {"name": "Regular", "price": 799, "total_seats": 200, "booked_seats": 112},
            {"name": "Premium", "price": 1499, "total_seats": 80, "booked_seats": 44},
            {"name": "VIP", "price": 2999, "total_seats": 30, "booked_seats": 18},
        ],
        "created_at": "2026-11-01T10:00:00Z",
    },
    {
        "id": "evt-2",
        "title": "Full-Stack AI & React Summit 2026",
        "description": (
            "Hands-on engineering talks, live architecture deep-dives, and networking with 400+ "
            "builders. Topics cover FastAPI, React 19 concurrent patterns, and production AI agents."
        ),
        "category_id": "cat-tech",
        "organizer_id": "u-org-2",
        "date": "2026-12-23",
        "time": "09:30",
        "end_time": "17:30",
        "location": "Bengaluru",
        "venue": "Bengaluru International Exhibition Centre",
        "banner_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
        "status": "approved",
        "rejection_reason": "",
        "tiers": [
            {"name": "Regular", "price": 999, "total_seats": 180, "booked_seats": 95},
            {"name": "Premium", "price": 1999, "total_seats": 60, "booked_seats": 32},
            {"name": "VIP", "price": 3499, "total_seats": 25, "booked_seats": 10},
        ],
        "created_at": "2026-11-05T12:00:00Z",
    },
    {
        "id": "evt-3",
        "title": "Winter Artisan Coffee & Pastry Tasting",
        "description": (
            "Sample single-origin pour-overs, seasonal espresso blends, and French pastries from "
            "18 local roasters and bakeries. Includes a take-home tasting journal."
        ),
        "category_id": "cat-food",
        "organizer_id": "u-org-1",
        "date": "2026-12-27",
        "time": "11:00",
        "end_time": "16:00",
        "location": "Pune",
        "venue": "Koregaon Park Courtyard",
        "banner_url": "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=1200&q=80",
        "status": "approved",
        "rejection_reason": "",
        "tiers": [
            {"name": "Regular", "price": 399, "total_seats": 150, "booked_seats": 88},
            {"name": "Premium", "price": 799, "total_seats": 50, "booked_seats": 29},
            {"name": "VIP", "price": 1299, "total_seats": 20, "booked_seats": 12},
        ],
        "created_at": "2026-11-10T09:00:00Z",
    },
    {
        "id": "evt-4",
        "title": "Modern Sculpture & Light Exhibition",
        "description": (
            "A curated gallery evening featuring kinetic light sculptures, live ambient cello, "
            "and a guided walkthrough with the exhibiting artists."
        ),
        "category_id": "cat-arts",
        "organizer_id": "u-org-1",
        "date": "2027-01-06",
        "time": "19:00",
        "end_time": "22:00",
        "location": "New Delhi",
        "venue": "India Habitat Centre, Lodhi Road",
        "banner_url": "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80",
        "status": "approved",
        "rejection_reason": "",
        "tiers": [
            {"name": "Regular", "price": 0, "total_seats": 120, "booked_seats": 64},
            {"name": "Premium", "price": 499, "total_seats": 40, "booked_seats": 18},
            {"name": "VIP", "price": 999, "total_seats": 15, "booked_seats": 5},
        ],
        "created_at": "2026-11-12T15:30:00Z",
    },
    {
        "id": "evt-5",
        "title": "Founders & Product Leaders Mixer",
        "description": (
            "Connect with early-stage founders, angel investors, and product designers in an "
            "intimate rooftop lounge setting. Lightning pitches followed by open networking."
        ),
        "category_id": "cat-business",
        "organizer_id": "u-org-2",
        "date": "2027-01-14",
        "time": "17:30",
        "end_time": "21:00",
        "location": "Bengaluru",
        "venue": "UB City Skydeck Lounge",
        "banner_url": "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80",
        "status": "approved",
        "rejection_reason": "",
        "tiers": [
            {"name": "Regular", "price": 499, "total_seats": 100, "booked_seats": 52},
            {"name": "Premium", "price": 999, "total_seats": 40, "booked_seats": 21},
            {"name": "VIP", "price": 1799, "total_seats": 15, "booked_seats": 8},
        ],
        "created_at": "2026-11-18T11:00:00Z",
    },
    {
        "id": "evt-6",
        "title": "Sunrise Rooftop Yoga & Breathwork",
        "description": (
            "Start your weekend with a 75-minute guided vinyasa flow, sound bath meditation, "
            "and cold-pressed juices overlooking the city skyline."
        ),
        "category_id": "cat-wellness",
        "organizer_id": "u-org-1",
        "date": "2027-01-17",
        "time": "07:30",
        "end_time": "10:00",
        "location": "Goa",
        "venue": "Anjuna Cliffside Terrace",
        "banner_url": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80",
        "status": "approved",
        "rejection_reason": "",
        "tiers": [
            {"name": "Regular", "price": 299, "total_seats": 60, "booked_seats": 34},
            {"name": "Premium", "price": 599, "total_seats": 25, "booked_seats": 14},
            {"name": "VIP", "price": 999, "total_seats": 10, "booked_seats": 4},
        ],
        "created_at": "2026-11-20T08:00:00Z",
    },
    {
        "id": "evt-7",
        "title": "Design Systems & CSS Architecture Bootcamp",
        "description": (
            "A practical workshop on building scalable design tokens, accessible UI primitives, "
            "and responsive layouts without heavy frameworks."
        ),
        "category_id": "cat-tech",
        "organizer_id": "u-org-2",
        "date": "2026-11-15",
        "time": "10:00",
        "end_time": "16:00",
        "location": "Hyderabad",
        "venue": "T-Hub Innovation Campus, HITEC City",
        "banner_url": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",
        "status": "approved",
        "rejection_reason": "",
        "tiers": [
            {"name": "Regular", "price": 699, "total_seats": 80, "booked_seats": 76},
            {"name": "Premium", "price": 1299, "total_seats": 30, "booked_seats": 28},
            {"name": "VIP", "price": 2199, "total_seats": 10, "booked_seats": 9},
        ],
        "created_at": "2026-10-01T10:00:00Z",
    },
    {
        "id": "evt-8",
        "title": "Midnight Jazz & Vinyl Listening Session",
        "description": (
            "An intimate candlelit jazz quartet performance followed by rare vinyl sets. "
            "Pending admin review before public listing."
        ),
        "category_id": "cat-music",
        "organizer_id": "u-org-1",
        "date": "2027-01-24",
        "time": "20:30",
        "end_time": "23:45",
        "location": "Chennai",
        "venue": "Mylapore Heritage Cellar",
        "banner_url": "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80",
        "status": "pending",
        "rejection_reason": "",
        "tiers": [
            {"name": "Regular", "price": 599, "total_seats": 90, "booked_seats": 0},
            {"name": "Premium", "price": 1199, "total_seats": 30, "booked_seats": 0},
            {"name": "VIP", "price": 1999, "total_seats": 12, "booked_seats": 0},
        ],
        "created_at": "2026-12-10T14:00:00Z",
    },
]

SEED_COUPONS = [
    {"code": "WELCOME10", "discount_type": "percent", "value": 10, "active": True, "label": "10% off"},
    {"code": "VIP20", "discount_type": "percent", "value": 20, "active": True, "label": "20% off"},
    {"code": "CORAL200", "discount_type": "flat", "value": 200, "active": True, "label": "₹200 off"},
]

SEED_BOOKINGS = [
    {
        "id": "bkg-1",
        "booking_ref": "EVT-2026-4821",
        "user_id": "u-att-1",
        "event_id": "evt-1",
        "tier_name": "Premium",
        "quantity": 2,
        "unit_price": 1499,
        "discount_amount": 300,
        "total_paid": 2698,
        "coupon_code": "WELCOME10",
        "payment_method": "Card •••• 4242",
        "status": "confirmed",
        "created_at": "2026-12-01T16:15:00Z",
    },
    {
        "id": "bkg-2",
        "booking_ref": "EVT-2026-1904",
        "user_id": "u-att-1",
        "event_id": "evt-7",
        "tier_name": "Regular",
        "quantity": 1,
        "unit_price": 699,
        "discount_amount": 0,
        "total_paid": 699,
        "coupon_code": "",
        "payment_method": "UPI",
        "status": "confirmed",
        "created_at": "2026-11-02T10:30:00Z",
    },
    {
        "id": "bkg-3",
        "booking_ref": "EVT-2026-7330",
        "user_id": "u-att-2",
        "event_id": "evt-2",
        "tier_name": "VIP",
        "quantity": 1,
        "unit_price": 3499,
        "discount_amount": 700,
        "total_paid": 2799,
        "coupon_code": "VIP20",
        "payment_method": "Card •••• 8810",
        "status": "confirmed",
        "created_at": "2026-12-05T09:45:00Z",
    },
]

SEED_WISHLISTS = {
    "u-att-1": ["evt-2", "evt-4"],
    "u-att-2": ["evt-1"],
}

SEED_REVIEWS = [
    {
        "id": "rev-1",
        "event_id": "evt-7",
        "user_id": "u-att-1",
        "user_name": "Aarav Sharma",
        "rating": 5,
        "comment": "Super practical workshop! Walked away with a complete token architecture we used at work the next day.",
        "created_at": "2026-11-16T18:00:00Z",
    },
    {
        "id": "rev-2",
        "event_id": "evt-1",
        "user_id": "u-att-2",
        "user_name": "Maya Lin",
        "rating": 5,
        "comment": "Last year's Neon Horizon was unforgettable—amazing sound quality and great food vendors.",
        "created_at": "2026-12-02T12:10:00Z",
    },
    {
        "id": "rev-3",
        "event_id": "evt-2",
        "user_id": "u-att-2",
        "user_name": "Maya Lin",
        "rating": 4,
        "comment": "Excited for the FastAPI + React 19 track! Great speaker lineup.",
        "created_at": "2026-12-06T09:00:00Z",
    },
]

SEED_NOTIFICATIONS = [
    {
        "id": "not-1",
        "user_id": "u-att-1",
        "title": "Booking Confirmed",
        "message": "Your 2 Premium tickets for Neon Horizon Indie Music Festival (EVT-2026-4821) are ready.",
        "type": "success",
        "read": False,
        "created_at": "2026-12-01T16:15:00Z",
    },
    {
        "id": "not-2",
        "user_id": "u-att-1",
        "title": "Price Drop Alert",
        "message": "Use code WELCOME10 for 10% off your next booking before Dec 31!",
        "type": "info",
        "read": False,
        "created_at": "2026-12-08T10:00:00Z",
    },
    {
        "id": "not-3",
        "user_id": "u-org-1",
        "title": "New Ticket Sale",
        "message": "Aarav Sharma booked 2 Premium tickets for Neon Horizon Indie Music Festival.",
        "type": "success",
        "read": False,
        "created_at": "2026-12-01T16:15:00Z",
    },
    {
        "id": "not-4",
        "user_id": "u-adm-1",
        "title": "Event Pending Approval",
        "message": "Midnight Jazz & Vinyl Listening Session was submitted by Elena Vance for review.",
        "type": "warning",
        "read": False,
        "created_at": "2026-12-10T14:00:00Z",
    },
]

SEED_REPORTS = [
    {
        "id": "rep-1",
        "event_id": "evt-5",
        "reporter_id": "u-att-2",
        "reason": "Venue capacity details were unclear in the description.",
        "status": "open",
        "created_at": "2026-12-09T11:20:00Z",
    },
]


def clone_seed(data):
    return deepcopy(data)
