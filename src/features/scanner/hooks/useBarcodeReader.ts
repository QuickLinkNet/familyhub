import { useEffect, useRef, useState, type RefObject } from 'react';
import { createReader } from '../utils/reader';

const pauseMs = 110;
/** Mittlere Helligkeit von 0 bis 255, darunter hebt sich der Licht-Knopf hervor. */
const darkBelow = 46;

/** Nur die Mitte zählt, dort liegt der Rahmen. Das ist schneller und verhindert Treffer am Rand. */
function drawMiddle(video: HTMLVideoElement, frame: HTMLCanvasElement) {
  const width = video.videoWidth * 0.9, height = video.videoHeight * 0.5;
  const scale = Math.min(1, 1280 / width);
  frame.width = Math.round(width * scale);
  frame.height = Math.round(height * scale);
  frame.getContext('2d', { willReadFrequently: true })?.drawImage(video, (video.videoWidth - width) / 2, (video.videoHeight - height) * 0.45, width, height, 0, 0, frame.width, frame.height);
}

function brightness(frame: HTMLCanvasElement) {
  const { data } = frame.getContext('2d', { willReadFrequently: true })!.getImageData(0, Math.floor(frame.height / 2), frame.width, 1);
  let sum = 0;
  for (let index = 0; index < data.length; index += 4) sum += data[index] * 0.3 + data[index + 1] * 0.59 + data[index + 2] * 0.11;
  return sum / (data.length / 4);
}

/** Schaut mehrmals pro Sekunde durch die Kamera und meldet jeden gelesenen Code. */
export function useBarcodeReader(video: RefObject<HTMLVideoElement | null>, active: boolean, onCode: (code: string) => void) {
  const [isDark, setIsDark] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const report = useRef(onCode);
  report.current = onCode;

  useEffect(() => {
    if (!active) return undefined;
    let left = false;
    let timer = 0;
    const frame = document.createElement('canvas');
    const run = async () => {
      const read = await createReader();
      let round = 0;
      const look = async () => {
        if (left) return;
        if (video.current && video.current.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.current.videoWidth > 0) {
          drawMiddle(video.current, frame);
          const code = await read(frame);
          if (left) return;
          if (code) report.current(code);
          if (round++ % 10 === 0) setIsDark(brightness(frame) < darkBelow);
        }
        timer = window.setTimeout(() => void look().catch(fail), pauseMs);
      };
      await look();
    };
    const fail = () => { if (!left) setHasFailed(true); };
    void run().catch(fail);
    return () => { left = true; window.clearTimeout(timer); };
  }, [active, video]);

  return { isDark, hasFailed };
}
