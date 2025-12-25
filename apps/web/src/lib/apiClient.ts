import { getAccessToken } from './authTokens';

export class ApiError extends Error {
  status: number;
  body: any;

  constructor(message: string, status: number, body?: any) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

function getApiBase(): string {
  const base = process.env.NEXT_PUBLIC_API_BASE;
  return base && base.length > 0 ? base.replace(/\/$/, '') : '/api';
}

function withQuery(path: string, query?: Record<string, string | number | boolean | undefined | null>) {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null) continue;
    params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${path}${path.includes('?') ? '&' : '?'}${qs}` : path;
}

export async function apiFetch<T>(path: string, options?: {
  method?: string;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: any;
  auth?: boolean;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}): Promise<T> {
  const url = `${getApiBase()}${withQuery(path.startsWith('/') ? path : `/${path}`, options?.query)}`;

  const headers: Record<string, string> = {
    ...(options?.headers ?? {}),
  };

  const token = options?.auth ? getAccessToken() : null;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let body: BodyInit | undefined;
  if (options?.body !== undefined) {
    if (options.body instanceof FormData) {
      body = options.body;
    } else {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
      body = JSON.stringify(options.body);
    }
  }

  const res = await fetch(url, {
    method: options?.method ?? (options?.body !== undefined ? 'POST' : 'GET'),
    headers,
    body,
    signal: options?.signal,
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  const payload = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    const msg = (payload && typeof payload === 'object' && payload.error) ? String(payload.error) : `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, payload);
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, query?: Record<string, any>) => apiFetch<T>(path, { query }),
  post: <T>(path: string, body?: any, auth?: boolean) => apiFetch<T>(path, { method: 'POST', body, auth }),
};
