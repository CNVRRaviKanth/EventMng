import { apiRequest, clearToken, getToken, mapUserFromApi, setToken } from './apiClient';

export async function loginUser(identifier, password, expectedRole = null) {
  try {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        identifier,
        password,
        expected_role: expectedRole || null,
      }),
    });
    setToken(data.access_token);
    return { ok: true, user: mapUserFromApi(data.user) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function registerUser({ name, email, password, role = 'attendee', organization = '' }) {
  try {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role, organization }),
    });
    setToken(data.access_token);
    return { ok: true, user: mapUserFromApi(data.user) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function fetchCurrentUser() {
  if (!getToken()) return null;
  try {
    const user = await apiRequest('/api/auth/me');
    return mapUserFromApi(user);
  } catch {
    clearToken();
    return null;
  }
}

export function logoutUser() {
  clearToken();
}
