import { cleanCode } from './codes';

type Read = (frame: HTMLCanvasElement) => Promise<{ text: string; format: string }[]>;
interface NativeDetector { detect: (source: CanvasImageSource) => Promise<{ rawValue: string; format: string }[]> }
interface NativeDetectorClass { new (options: { formats: string[] }): NativeDetector; getSupportedFormats: () => Promise<string[]> }

/** Der Leser, den manche Browser schon mitbringen. Vor allem Android. */
async function nativeReader(): Promise<Read | null> {
  const Detector = (globalThis as { BarcodeDetector?: NativeDetectorClass }).BarcodeDetector;
  if (!Detector) return null;
  const supported: string[] = await Detector.getSupportedFormats().catch(() => []);
  if (!supported.includes('ean_13')) return null;
  const detector = new Detector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'].filter(format => supported.includes(format)) });
  return async frame => (await detector.detect(frame)).map(({ rawValue, format }) => ({ text: rawValue, format }));
}

/** zxing-wasm vom eigenen Server. Wird erst geladen, wenn ein Gerät es braucht, vor allem iPhones. */
async function bundledReader(): Promise<Read> {
  const [{ prepareZXingModule, readBarcodes }, { default: wasm }] = await Promise.all([import('zxing-wasm/reader'), import('zxing-wasm/reader/zxing_reader.wasm?url')]);
  await prepareZXingModule({ overrides: { locateFile: (file: string, folder: string) => (file.endsWith('.wasm') ? wasm : `${folder}${file}`) }, fireImmediately: true });
  return async frame => {
    const pixels = frame.getContext('2d', { willReadFrequently: true })?.getImageData(0, 0, frame.width, frame.height);
    return pixels ? readBarcodes(pixels, { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], maxNumberOfSymbols: 1, tryInvert: false }) : [];
  };
}

/** Liest einen Strichcode aus einem Kamerabild. Das Bild verlässt das Gerät nie. */
export async function createReader(): Promise<(frame: HTMLCanvasElement) => Promise<string | null>> {
  let read = await nativeReader() ?? await bundledReader();
  let isNative = true;
  let shortCode: string | null = null;
  return async frame => {
    let found: Awaited<ReturnType<Read>> = [];
    try { found = await read(frame); }
    catch (cause) {
      if (!isNative) throw cause;
      isNative = false;
      read = await bundledReader();
    }
    const code = found.map(({ text, format }) => cleanCode(text, format)).find(Boolean) ?? null;
    // Kurze Codes sind schneller verlesen, sie zählen erst beim zweiten gleichen Bild.
    if (code?.length !== 8) { shortCode = null; return code; }
    const confirmed = shortCode === code;
    shortCode = code;
    return confirmed ? code : null;
  };
}
