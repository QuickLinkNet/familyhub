export type ApiSuccess<T> = { success: true; data: T };
export type ApiFailure = { success: false; error: { code: string; message: string } };
type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure;

export class ApiError extends Error {
  constructor(public readonly code: string, message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

const deployedApiBaseUrl = import.meta.env.BASE_URL.replace(/\/$/, '') + '/api/v1';
export const apiBaseUrl = import.meta.env.DEV
  ? import.meta.env.VITE_API_BASE_URL ?? deployedApiBaseUrl
  : deployedApiBaseUrl;
let csrfToken: string | null = null;
const retryableStatuses = new Set([500, 502, 503, 504]);

export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

async function requestWithRetry(url: string, init: RequestInit, method: string): Promise<Response> {
  const maxAttempts = ['GET', 'HEAD'].includes(method) ? 3 : 1;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch(url, { ...init, cache: 'no-store' });
      if (attempt < maxAttempts && retryableStatuses.has(response.status)) {
        await new Promise(resolve => window.setTimeout(resolve, attempt * 350));
        continue;
      }
      return response;
    } catch (error) {
      if (init.signal?.aborted || attempt === maxAttempts) throw error;
      await new Promise(resolve => window.setTimeout(resolve, attempt * 350));
    }
  }
  throw new ApiError('NETWORK_ERROR', 'Die Live-API ist vorübergehend nicht erreichbar.', 0);
}

/** `keepalive`: kommt auch an, wenn die Seite im selben Moment zugeht. */
export async function apiRequest<T>(path: string, method: string, body?: unknown, signal?: AbortSignal, keepalive = false): Promise<T> {
  const hasBody = body !== undefined;
  const response = await requestWithRetry(`${apiBaseUrl}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...(csrfToken !== null && !['GET', 'HEAD'].includes(method) ? { 'X-CSRF-Token': csrfToken } : {})
    },
    body: hasBody ? JSON.stringify(body) : undefined,
    signal,
    keepalive,
    credentials: 'include'
  }, method);

  if (response.status === 204) {
    return undefined as T;
  }

  let envelope: ApiEnvelope<T>;
  try {
    envelope = await response.json() as ApiEnvelope<T>;
  } catch {
    throw new ApiError('INVALID_RESPONSE', 'Der Server hat keine gültige Antwort geliefert.', response.status);
  }

  if (!response.ok || !envelope.success) {
    const error = envelope.success
      ? { code: 'REQUEST_FAILED', message: 'Die Anfrage ist fehlgeschlagen.' }
      : envelope.error;
    if (response.status === 401) {
      csrfToken = null;
    }
    throw new ApiError(error.code, error.message, response.status);
  }

  return envelope.data;
}

export const apiGet = <T>(path: string, signal?: AbortSignal) => apiRequest<T>(path, 'GET', undefined, signal);
export const apiPost = <T>(path: string, body: unknown) => apiRequest<T>(path, 'POST', body);
export const apiPut = <T>(path: string, body: unknown) => apiRequest<T>(path, 'PUT', body);
export const apiDelete = <T>(path: string) => apiRequest<T>(path, 'DELETE');

export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const response = await requestWithRetry(`${apiBaseUrl}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      ...(csrfToken !== null ? { 'X-CSRF-Token': csrfToken } : {})
    },
    body: formData,
    credentials: 'include'
  }, 'POST');
  let envelope: ApiEnvelope<T>;
  try { envelope = await response.json() as ApiEnvelope<T>; }
  catch { throw new ApiError('INVALID_RESPONSE', 'Der Server hat keine gültige Antwort geliefert.', response.status); }
  if (!response.ok || !envelope.success) {
    const error = envelope.success ? { code: 'REQUEST_FAILED', message: 'Die Anfrage ist fehlgeschlagen.' } : envelope.error;
    throw new ApiError(error.code, error.message, response.status);
  }
  return envelope.data;
}

export const apiAssetUrl = (path: string) => `${apiBaseUrl}${path}`;
