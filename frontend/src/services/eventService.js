import {
  apiRequest,
  mapEventFromApi,
  mapReportFromApi,
  mapReviewFromApi,
} from './apiClient';

export async function getCategories() {
  return apiRequest('/api/categories');
}

export async function getFilteredEvents(filters = {}) {
  const params = new URLSearchParams();
  if (filters.keyword) params.set('keyword', filters.keyword);
  if (filters.categoryId && filters.categoryId !== 'all') params.set('category_id', filters.categoryId);
  if (filters.location && filters.location !== 'all') params.set('location', filters.location);
  if (filters.dateFrom) params.set('date_from', filters.dateFrom);
  if (filters.dateTo) params.set('date_to', filters.dateTo);
  if (filters.priceFilter && filters.priceFilter !== 'all') params.set('price_filter', filters.priceFilter);
  if (filters.sortBy) params.set('sort_by', filters.sortBy);
  if (filters.organizerId) params.set('organizer_id', filters.organizerId);
  if (filters.includeUnapproved) params.set('include_unapproved', 'true');

  const qs = params.toString();
  const data = await apiRequest(`/api/events${qs ? `?${qs}` : ''}`);
  return data.map(mapEventFromApi);
}

export async function getEventById(id) {
  const data = await apiRequest(`/api/events/${id}`);
  return mapEventFromApi(data);
}

export async function createEvent(payload) {
  const body = {
    title: payload.title,
    description: payload.description,
    category_id: payload.categoryId,
    date: payload.date,
    time: payload.time,
    end_time: payload.endTime || '22:00',
    location: payload.location,
    venue: payload.venue,
    banner_url: payload.bannerUrl || '',
    tiers: payload.tiers.map((t) => ({
      name: t.name,
      price: Number(t.price) || 0,
      total_seats: Number(t.totalSeats) || 1,
    })),
  };
  const data = await apiRequest('/api/events', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return mapEventFromApi(data);
}

export async function updateEvent(eventId, payload) {
  const body = {
    title: payload.title,
    description: payload.description,
    category_id: payload.categoryId,
    date: payload.date,
    time: payload.time,
    end_time: payload.endTime || '22:00',
    location: payload.location,
    venue: payload.venue,
    banner_url: payload.bannerUrl || '',
    tiers: payload.tiers.map((t) => ({
      name: t.name,
      price: Number(t.price) || 0,
      total_seats: Number(t.totalSeats) || 1,
    })),
  };
  const data = await apiRequest(`/api/events/${eventId}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  return mapEventFromApi(data);
}

export async function deleteEvent(eventId) {
  await apiRequest(`/api/events/${eventId}`, { method: 'DELETE' });
}

export async function uploadEventBanner(eventId, file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest(`/api/events/${eventId}/banner`, {
    method: 'POST',
    body: formData,
  });
}

export async function getReviewsByEvent(eventId) {
  const data = await apiRequest(`/api/events/${eventId}/reviews`);
  return data.map(mapReviewFromApi);
}

export async function addReview({ eventId, rating, comment }) {
  const data = await apiRequest(`/api/events/${eventId}/reviews`, {
    method: 'POST',
    body: JSON.stringify({ rating: Number(rating), comment }),
  });
  return mapReviewFromApi(data);
}

export async function getWishlistIds() {
  const data = await apiRequest('/api/wishlist');
  return data.wishlist_ids || [];
}

export async function toggleWishlist(eventId) {
  return apiRequest(`/api/wishlist/${eventId}`, { method: 'POST' });
}

export async function submitEventReport({ eventId, reason }) {
  const data = await apiRequest(`/api/events/${eventId}/report`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return mapReportFromApi(data);
}
