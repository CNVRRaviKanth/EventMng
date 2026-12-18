export const API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.PROD ? '' : 'http://localhost:8000');
const TOKEN_KEY = 'eventmng_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.detail || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export function mapUserFromApi(u) {
  if (!u) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    organization: u.organization || '',
    createdAt: u.created_at,
  };
}

export function mapEventFromApi(e) {
  if (!e) return null;
  const banner = e.banner_url?.startsWith('/uploads/')
    ? `${API_BASE_URL}${e.banner_url}`
    : e.banner_url || '';
  return {
    id: e.id,
    title: e.title,
    description: e.description,
    categoryId: e.category_id,
    organizerId: e.organizer_id,
    organizerName: e.organizer_name || 'EventMng Host',
    date: e.date,
    time: e.time,
    endTime: e.end_time,
    location: e.location,
    venue: e.venue,
    bannerUrl: banner,
    status: e.status,
    rejectionReason: e.rejection_reason || '',
    tiers: (e.tiers || []).map((t) => ({
      name: t.name,
      price: Number(t.price),
      totalSeats: Number(t.total_seats),
      bookedSeats: Number(t.booked_seats),
    })),
    ratingSummary: e.rating_summary || { average: 0, count: 0 },
    createdAt: e.created_at,
  };
}

export function mapBookingFromApi(b) {
  if (!b) return null;
  return {
    id: b.id,
    bookingRef: b.booking_ref,
    userId: b.user_id,
    eventId: b.event_id,
    tierName: b.tier_name,
    quantity: b.quantity,
    unitPrice: b.unit_price,
    discountAmount: b.discount_amount,
    totalPaid: b.total_paid,
    couponCode: b.coupon_code || '',
    paymentMethod: b.payment_method,
    status: b.status,
    createdAt: b.created_at,
  };
}

export function mapReviewFromApi(r) {
  return {
    id: r.id,
    eventId: r.event_id,
    userId: r.user_id,
    userName: r.user_name,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.created_at,
  };
}

export function mapNotificationFromApi(n) {
  return {
    id: n.id,
    userId: n.user_id,
    title: n.title,
    message: n.message,
    type: n.type,
    read: n.read,
    createdAt: n.created_at,
  };
}

export function mapReportFromApi(r) {
  return {
    id: r.id,
    eventId: r.event_id,
    reporterId: r.reporter_id,
    reason: r.reason,
    status: r.status,
    createdAt: r.created_at,
  };
}
