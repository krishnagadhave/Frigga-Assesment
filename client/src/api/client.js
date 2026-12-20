const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getStoredToken() {
  try {
    return localStorage.getItem('sahyadri_x_token');
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem('sahyadri_x_token', token);
    } else {
      localStorage.removeItem('sahyadri_x_token');
    }
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.details = data.details;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  login: (body) => apiRequest('/auth/login', { method: 'POST', body }),
  register: (body) => apiRequest('/auth/register', { method: 'POST', body }),
  me: () => apiRequest('/auth/me'),

  // Trails
  getTrails: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return apiRequest(`/trails${qs ? `?${qs}` : ''}`);
  },
  getNearbyTrails: ({ lat, lng, maxKm = 200 }) =>
    apiRequest(`/trails/nearby?lat=${lat}&lng=${lng}&maxKm=${maxKm}`),
  getTrailDetail: (slugOrId) => apiRequest(`/trails/${slugOrId}`),

  // Bookings
  createBooking: (body) => apiRequest('/bookings', { method: 'POST', body }),
  getMyBookings: () => apiRequest('/bookings/me'),
  cancelBooking: (id) => apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH' }),

  // Live Feed
  getFeed: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return apiRequest(`/feed${qs ? `?${qs}` : ''}`);
  },
  createFeedPost: (body) => apiRequest('/feed', { method: 'POST', body }),
  toggleLike: (id) => apiRequest(`/feed/${id}/like`, { method: 'POST' }),
  deleteFeedPost: (id) => apiRequest(`/feed/${id}`, { method: 'DELETE' }),

  // Alerts & Stats
  getAlerts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return apiRequest(`/alerts${qs ? `?${qs}` : ''}`);
  },
  getStats: () => apiRequest('/alerts/stats'),
};
