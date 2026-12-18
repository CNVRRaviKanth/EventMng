import { apiRequest, mapNotificationFromApi } from './apiClient';

export async function getUserNotifications() {
  const data = await apiRequest('/api/notifications');
  return data.map(mapNotificationFromApi);
}

export async function markNotificationRead(id) {
  await apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH' });
}

export async function markAllNotificationsRead() {
  await apiRequest('/api/notifications/read-all', { method: 'PATCH' });
}

export async function clearUserNotifications() {
  await apiRequest('/api/notifications', { method: 'DELETE' });
}
