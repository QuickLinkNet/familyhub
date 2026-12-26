import { useMutation } from '@tanstack/react-query';
import { forgetProduct, saveProduct, uploadProductPhoto } from '../api/scannerApi';
import type { ProductNaming } from './useScanSession';
import { useRefreshScanner } from './useScanner';

/** Name und Bereich zuerst, dann das Foto. Scheitert nur das Foto, bleibt der Name trotzdem gemerkt. */
export function useSaveProduct() {
  const refresh = useRefreshScanner();
  return useMutation({
    mutationFn: async ({ code, name, category, photo }: ProductNaming & { code: string }) => {
      const product = await saveProduct(code, { name, category });
      return photo ? uploadProductPhoto(code, photo).catch(() => product) : product;
    },
    onSuccess: refresh,
  });
}

export function useForgetProduct() {
  const refresh = useRefreshScanner();
  return useMutation({ mutationFn: forgetProduct, onSuccess: refresh });
}
