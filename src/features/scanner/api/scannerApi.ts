import { apiAssetUrl, apiDelete, apiGet, apiPost, apiPut, apiUpload } from '../../../services/apiClient';
import type { ShoppingCategory } from '../../shopping/types/shopping';
import type { Product, ScanAnswer, ScanInput, ScannerOverview } from '../types/scan';

export const getScanner = (signal?: AbortSignal) => apiGet<ScannerOverview>('/scanner', signal);
export const sendScan = (input: ScanInput) => apiPost<ScanAnswer>('/scans', input);
export const undoScan = (scanId: string) => apiDelete<void>(`/scans/${scanId}`);
export const saveProduct = (code: string, input: { name: string; category: ShoppingCategory }) => apiPut<Product>(`/products/${code}`, input);

export const forgetProduct = (code: string) => apiDelete<void>(`/products/${code}`);

export const uploadProductPhoto = (code: string, photo: Blob) => {
  const form = new FormData();
  form.append('photo', photo, 'produkt.jpg');
  return apiUpload<Product>(`/products/${code}/photo`, form);
};

export const productPhotoUrl = (code: string, photoId: string) => apiAssetUrl(`/products/${code}/photo?v=${photoId}`);
