import { ApiError, apiAssetUrl, apiGet, apiPost, apiUpload } from '../../../services/apiClient';
import type { MediaBackupOverview, MediaPart, MediaPartResult } from '../types/mediaBackup';

const base = '/admin/media-backup';
const ATTEMPTS = 4;

export const getMediaBackup = (signal?: AbortSignal) => apiGet<MediaBackupOverview>(base, signal);
export const mediaPartUrl = (part: MediaPart) => apiAssetUrl(`${base}/parts/${part.from}/${part.to}`);

/** Ein Stück schicken. Bricht die Verbindung ab, darf dasselbe Stück noch einmal kommen. */
async function sendChunk(id: string, offset: number, chunk: Blob) {
  for (let attempt = 1; ; attempt += 1) {
    const form = new FormData();
    form.append('offset', String(offset));
    form.append('chunk', chunk, 'teil');
    try {
      await apiUpload(`${base}/uploads/${id}/chunks`, form);
      return;
    } catch (error) {
      const refused = error instanceof ApiError && error.status >= 400 && error.status < 500;
      if (refused || attempt === ATTEMPTS) throw error;
      await new Promise(resolve => window.setTimeout(resolve, attempt * 1000));
    }
  }
}

/** Einen Teil in Stücken hochladen und einspielen. So stört keine Upload-Grenze des Servers. */
export async function restoreMediaPart(file: File, onSent: (bytes: number) => void): Promise<MediaPartResult> {
  const { id, chunkSize } = await apiPost<{ id: string; chunkSize: number }>(`${base}/uploads`, {});
  for (let offset = 0; offset < file.size; offset += chunkSize) {
    const chunk = file.slice(offset, offset + chunkSize);
    await sendChunk(id, offset, chunk);
    onSent(offset + chunk.size);
  }
  return apiPost<MediaPartResult>(`${base}/uploads/${id}/finish`, {});
}
