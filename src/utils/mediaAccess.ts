/** Kamera oder Mikrofon wurde nicht erlaubt. Alles andere heißt: fehlt oder ist gerade belegt. */
export const isMediaRefused = (cause: unknown) => cause instanceof DOMException && ['NotAllowedError', 'SecurityError'].includes(cause.name);

export type MediaProblem = 'denied' | 'missing';
