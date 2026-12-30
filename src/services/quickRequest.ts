import { ApiError, apiRequest } from './apiClient';

/** Ein hängendes Netz soll eine Runde oder einen Anruf nicht minutenlang aufhalten. */
const TIMEOUT_MS = 12_000;

/** Für alles, was im Sekundentakt läuft: gibt früh auf und versucht es beim nächsten Mal wieder. */
export const quickRequest = <T>(method: 'GET' | 'POST', path: string, body?: unknown, { keepalive = false, timeoutMs = TIMEOUT_MS } = {}) => apiRequest<T>(path, method, body, AbortSignal.timeout(timeoutMs), keepalive);

/** Kein Netz oder Server gerade weg: später noch einmal versuchen lohnt sich. Alles andere ist eine echte Ablehnung. */
export const isOffline = (error: unknown) => !(error instanceof ApiError) || error.status === 0 || error.status >= 502;
