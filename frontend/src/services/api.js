const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function getAuthHeader(tokenKey) {
  if (!tokenKey) return {};
  const token = localStorage.getItem(tokenKey);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body = null,
    tokenKey = null,
    isFormData = false,
    headers = {},
  } = options;

  const requestHeaders = {
    ...getAuthHeader(tokenKey),
    ...headers,
  };

  if (!isFormData && body !== null && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: requestHeaders,
    body: isFormData ? body : body !== null ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : await response.text();

  if (!response.ok) {
    const message =
      (typeof data === 'object' && data?.message) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data?.errors || data);
  }

  return data;
}

export async function fetchPublicConfig() {
  return apiRequest('/public/config');
}

export { API_BASE, ApiError };

