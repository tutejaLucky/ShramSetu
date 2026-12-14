// Talks to the Shram Setu backend (/api/v1). The access token lives in memory only; the refresh token is kept in
// localStorage so a reload keeps you signed in. A 401 refreshes once and retries; if that fails you are signed out.

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const BASE = '/api/v1';
const REFRESH_KEY = 'ss.refresh';

let accessToken: string | null = null;
let refreshing: Promise<boolean> | null = null;
const signedOutListeners = new Set<() => void>();

export const tokens = {
  set(access: string, refresh: string) {
    accessToken = access;
    try { localStorage.setItem(REFRESH_KEY, refresh); } catch { /* private mode: stay signed in for this tab only */ }
  },
  clear() {
    accessToken = null;
    try { localStorage.removeItem(REFRESH_KEY); } catch { /* ignore */ }
  },
  refreshToken(): string | null {
    try { return localStorage.getItem(REFRESH_KEY); } catch { return null; }
  },
  hasSession() { return Boolean(accessToken || this.refreshToken()); },
};

export const onSignedOut = (fn: () => void) => { signedOutListeners.add(fn); return () => { signedOutListeners.delete(fn); }; };

async function refresh(): Promise<boolean> {
  const rt = tokens.refreshToken();
  if (!rt) return false;
  refreshing ??= (async () => {
    try {
      const res = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: rt }),
      });
      if (!res.ok) return false;
      const body = await res.json();
      tokens.set(body.data.accessToken, body.data.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      setTimeout(() => { refreshing = null; }, 0);
    }
  })();
  return refreshing;
}

/** Makes sure an access token exists (used when the app starts). */
export const ensureSession = async () => Boolean(accessToken) || refresh();

type Query = Record<string, string | number | boolean | undefined | null | string[]>;
interface Options { method?: string; body?: unknown; query?: Query; signal?: AbortSignal; form?: FormData }

function url(path: string, query?: Query) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) continue;
    qs.set(k, Array.isArray(v) ? v.join(',') : String(v));
  }
  const s = qs.toString();
  return `${BASE}${path}${s ? `?${s}` : ''}`;
}

async function send(path: string, o: Options): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  let body: BodyInit | undefined;
  if (o.form) body = o.form;
  else if (o.body !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(o.body); }
  return fetch(url(path, o.query), { method: o.method ?? 'GET', headers, body, signal: o.signal });
}

/** Calls the API and returns `data`. Throws ApiError with the server's message. */
export async function api<T = unknown>(path: string, o: Options = {}): Promise<T> {
  let res: Response;
  try {
    res = await send(path, o);
    if (res.status === 401 && tokens.refreshToken() && !path.startsWith('/auth/')) {
      if (await refresh()) res = await send(path, o);
      else { tokens.clear(); signedOutListeners.forEach((f) => f()); }
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, 'Could not reach the server. Check your internet connection.');
  }
  let json: { success?: boolean; data?: T; message?: string } | null = null;
  try { json = await res.json(); } catch { /* empty or non-JSON body */ }
  if (!res.ok || json?.success === false) {
    const fallback = res.status === 429 ? 'Too many requests. Wait a minute and try again.'
      : res.status >= 500 ? 'The server had a problem. Try again in a moment.' : 'Something went wrong.';
    throw new ApiError(res.status, json?.message || fallback);
  }
  return (json?.data ?? null) as T;
}

export const get = <T,>(path: string, query?: Query, signal?: AbortSignal) => api<T>(path, { query, signal });
export const post = <T,>(path: string, body?: unknown) => api<T>(path, { method: 'POST', body });
export const put = <T,>(path: string, body?: unknown) => api<T>(path, { method: 'PUT', body });
export const patch = <T,>(path: string, body?: unknown) => api<T>(path, { method: 'PATCH', body });
export const del = <T,>(path: string) => api<T>(path, { method: 'DELETE' });
export const upload = <T,>(path: string, form: FormData) => api<T>(path, { method: 'POST', form });

export const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');
