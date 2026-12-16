import { ApiError } from '../services/apiClient';

/** Server-Text zeigen, sonst den verständlichen Ersatz der Seite. */
export const errorMessage = (cause: unknown, fallback: string) => (cause instanceof ApiError ? cause.message : fallback);
