import {
  apiRequest,
  mapBookingFromApi,
  mapEventFromApi,
  mapReportFromApi,
  mapUserFromApi,
} from './apiClient';

export async function getAllUsers() {
  const data = await apiRequest('/api/admin/users');
  return data.map(mapUserFromApi);
}

export async function toggleUserStatus(userId) {
  try {
    const data = await apiRequest(`/api/admin/users/${userId}/status`, { method: 'PATCH' });
    return { ok: true, user: mapUserFromApi(data) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function getCategories() {
  return apiRequest('/api/categories');
}

export async function addCategory({ name, color }) {
  try {
    const category = await apiRequest('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name, color }),
    });
    return { ok: true, category };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function deleteCategory(id) {
  try {
    await apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function approveEvent(eventId) {
  const data = await apiRequest(`/api/admin/events/${eventId}/approve`, { method: 'POST' });
  return mapEventFromApi(data);
}

export async function rejectEvent(eventId, reason = 'Does not meet platform guidelines.') {
  const data = await apiRequest(`/api/admin/events/${eventId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return mapEventFromApi(data);
}

export async function getAllBookings() {
  const data = await apiRequest('/api/admin/bookings');
  return data.map(mapBookingFromApi);
}

export async function getAllReports() {
  const data = await apiRequest('/api/admin/reports');
  return data.map(mapReportFromApi);
}

export async function resolveReport(reportId, action) {
  const data = await apiRequest(`/api/admin/reports/${reportId}/resolve`, {
    method: 'POST',
    body: JSON.stringify({ action }),
  });
  return mapReportFromApi(data);
}

export async function getPlatformStats() {
  const s = await apiRequest('/api/admin/stats');
  return {
    totalUsers: s.total_users,
    organizersCount: s.organizers_count,
    totalEvents: s.total_events,
    approvedEvents: s.approved_events,
    pendingEvents: s.pending_events,
    rejectedEvents: s.rejected_events,
    totalBookings: s.total_bookings,
    ticketsSold: s.tickets_sold,
    totalRevenue: s.total_revenue,
    openReports: s.open_reports,
  };
}

export async function getOrganizerAnalytics() {
  return apiRequest('/api/organizer/analytics');
}

export async function getOrganizerAttendees(eventId = 'all', search = '') {
  const params = new URLSearchParams();
  if (eventId && eventId !== 'all') params.set('event_id', eventId);
  if (search) params.set('search', search);
  const qs = params.toString();
  return apiRequest(`/api/organizer/attendees${qs ? `?${qs}` : ''}`);
}
