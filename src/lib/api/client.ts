/**
 * REST API Client cho VideoMind
 * Base URL: http://localhost:3002/api/v1 (local)
 * Production: lấy từ NEXT_PUBLIC_API_BASE_URL
 */

import { clearSession, saveSession, storedAccessToken, storedRefreshToken, type AuthSession } from './session';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3002/api/v1';
let refreshInFlight: Promise<string | null> | null = null;

/**
 * HTTP Response types
 */
export interface ApiResponse<T> {
  data?: T;
  success?: boolean;
  error?: {
    message: string;
    code?: string;
    details?: Record<string, unknown>;
  };
}

/**
 * Error class cho API requests
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Request options
 */
interface RequestOptions {
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  token?: string;
  guestSessionToken?: string;
  timeout?: number;
  retry?: boolean;
  keepalive?: boolean;
}

function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;
  const refreshToken = storedRefreshToken();
  if (!refreshToken) return Promise.resolve(null);
  const run = async () => {
    const current = storedRefreshToken();
    if (current !== refreshToken) return storedAccessToken() ?? null;
    let response: Response;
    try {
      response = await fetch(`${API_BASE_URL}/auth/refresh`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: refreshToken }), signal: AbortSignal.timeout(10000), credentials: 'omit' });
    } catch (error) {
      throw new ApiError(0, 'AUTH_REFRESH_UNAVAILABLE', 'Could not reach the identity service to refresh your session. Please try again.', error instanceof Error ? { reason: error.message } : undefined);
    }
    if (!response.ok) {
      if ([400,401,403].includes(response.status)) {
        if (storedRefreshToken() !== refreshToken) return storedAccessToken() ?? null;
        await new Promise(resolve => setTimeout(resolve, 150));
        if (storedRefreshToken() !== refreshToken) return storedAccessToken() ?? null;
        clearSession();
        return null;
      }
      throw new ApiError(response.status, 'AUTH_REFRESH_UNAVAILABLE', `Could not refresh your session (${response.status}). Please try again.`);
    }
    const session = await response.json() as AuthSession;
    if (!session.access_token || !session.refresh_token) throw new ApiError(502, 'AUTH_REFRESH_UNAVAILABLE', 'The identity service returned an invalid session.');
    if (storedRefreshToken() === refreshToken) saveSession(session);
    return storedAccessToken() ?? session.access_token;
  };
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
  refreshInFlight = (locks ? locks.request('videomind-auth-refresh', run) : run()).finally(() => { refreshInFlight = null; });
  return refreshInFlight;
}

/**
 * Fetch data từ API
 */
async function request<T>(
  endpoint: string,
  options: RequestOptions
): Promise<T> {
  const {
    method,
    headers = {},
    body,
    token,
    guestSessionToken,
    timeout = 30000,
    retry = true,
    keepalive = false,
  } = options;

  const url = `${API_BASE_URL}${endpoint}`;
  const authEndpoint = ['/auth/login', '/auth/register', '/auth/refresh'].includes(endpoint);
  const activeToken = token ?? (authEndpoint ? undefined : storedAccessToken());
  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers,
  };

  // Add authentication
  if (activeToken) {
    finalHeaders['Authorization'] = `Bearer ${activeToken}`;
  }

  // Add guest session token nếu có
  if (guestSessionToken) {
    finalHeaders['X-Guest-Session-Token'] = guestSessionToken;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    // For localhost (development), never send credentials to avoid CORS wildcard issues
    // For production, use credentials only with token
    const isLocalhost = url.includes('localhost') || url.includes('127.0.0.1');
    const credentialsMode = isLocalhost && !activeToken ? 'omit' : (activeToken ? 'omit' : 'include');

    const response = await fetch(url, {
      method,
      headers: finalHeaders,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      credentials: credentialsMode,
      ...(keepalive ? { keepalive: true } : {}),
    });

    clearTimeout(timeoutId);

    if (response.status === 401 && retry && !authEndpoint && activeToken && storedRefreshToken()) {
      const latest = storedAccessToken();
      const next = latest && latest !== activeToken ? latest : await refreshAccessToken();
      if (next) return request<T>(endpoint, { ...options, token: next, retry: false });
    }

    // Handle non-OK responses
    if (!response.ok) {
      let errorData: Record<string, unknown> = {};
      try {
        errorData = (await response.json()) as Record<string, unknown>;
      } catch {
        errorData = { message: response.statusText };
      }

      const message = Array.isArray(errorData.message) ? errorData.message.join(', ') : (errorData.message as string) || response.statusText;
      throw new ApiError(
        response.status,
        (errorData.code as string) || 'UNKNOWN_ERROR',
        message,
        errorData.details as Record<string, unknown>
      );
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    // Parse response
    const data = (await response.json()) as T;
    return data;
  } catch (error) {
    clearTimeout(timeoutId);

    // Re-throw API errors
    if (error instanceof ApiError) {
      throw error;
    }

    // Handle fetch errors (network, abort, etc)
    if (error instanceof TypeError) {
      if (error.message.includes('aborted')) {
        throw new ApiError(408, 'TIMEOUT', 'Request timeout');
      }
      if (error.message.includes('Failed to fetch') || error.message.includes('CORS')) {
        throw new ApiError(
          0,
          'CORS_ERROR',
          `CORS Error: Unable to reach ${url}. Make sure Backend is running on ${API_BASE_URL}`
        );
      }
      throw new ApiError(0, 'NETWORK_ERROR', error.message);
    }

    // Unknown error
    throw new ApiError(500, 'UNKNOWN_ERROR', String(error));
  }
}

/**
 * GET request
 */
export async function get<T>(
  endpoint: string,
  token?: string,
  guestSessionToken?: string
): Promise<T> {
  return request<T>(endpoint, {
    method: 'GET',
    token,
    guestSessionToken,
  });
}

/**
 * POST request
 */
export async function post<T>(
  endpoint: string,
  body?: unknown,
  token?: string,
  guestSessionToken?: string
): Promise<T> {
  return request<T>(endpoint, {
    method: 'POST',
    body,
    token,
    guestSessionToken,
  });
}

/**
 * PATCH request
 */
export async function patch<T>(
  endpoint: string,
  body?: unknown,
  token?: string,
  keepalive = false
): Promise<T> {
  return request<T>(endpoint, {
    method: 'PATCH',
    body,
    token,
    keepalive,
  });
}

/**
 * PUT request
 */
export async function put<T>(
  endpoint: string,
  body?: unknown,
  token?: string
): Promise<T> {
  return request<T>(endpoint, {
    method: 'PUT',
    body,
    token,
  });
}

/**
 * DELETE request
 */
export async function del<T>(
  endpoint: string,
  token?: string
): Promise<T> {
  return request<T>(endpoint, {
    method: 'DELETE',
    token,
  });
}

/**
 * Build query string
 */
export function buildQueryString(params?: Record<string, unknown>): string {
  if (!params || Object.keys(params).length === 0) {
    return '';
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      searchParams.append(key, String(value));
    }
  });

  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}
