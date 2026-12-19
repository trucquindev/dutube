export interface AuthSession { access_token: string; refresh_token: string; user?: unknown; }

const ACCESS = 'access_token';
const REFRESH = 'refresh_token';
const USER = 'user';
const CHANGE = 'videomind-auth-change';

export function storedAccessToken(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  return localStorage.getItem(ACCESS) ?? undefined;
}

export function storedRefreshToken(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  return localStorage.getItem(REFRESH) ?? undefined;
}

export function storedUser<T>(): T | undefined {
  if (typeof window === 'undefined') return undefined;
  const raw = localStorage.getItem(USER);
  if (!raw) return undefined;
  try { return JSON.parse(raw) as T; } catch { return undefined; }
}

export function saveSession(session: AuthSession): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCESS, session.access_token);
  localStorage.setItem(REFRESH, session.refresh_token);
  if (session.user) localStorage.setItem(USER, JSON.stringify(session.user));
  window.dispatchEvent(new Event(CHANGE));
}

export function updateStoredUser(user: unknown): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER, JSON.stringify(user));
  window.dispatchEvent(new Event(CHANGE));
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS);
  localStorage.removeItem(REFRESH);
  localStorage.removeItem(USER);
  window.dispatchEvent(new Event(CHANGE));
}

export function subscribeAuth(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const onStorage = (event: StorageEvent) => { if (!event.key || [ACCESS, REFRESH, USER].includes(event.key)) callback(); };
  window.addEventListener(CHANGE, callback);
  window.addEventListener('storage', onStorage);
  return () => { window.removeEventListener(CHANGE, callback); window.removeEventListener('storage', onStorage); };
}
