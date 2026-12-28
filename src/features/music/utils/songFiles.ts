const megabyte = 1024 * 1024;
const sizeLimit = 64 * megabyte;
const endings = ['mp3', 'm4a', 'wav'];

export const songAccept = ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', ...endings.map(ending => `.${ending}`)].join(',');

/** Grund, warum eine Datei gar nicht erst gesendet wird. Die Endung zählt, Geräte melden den Typ sehr verschieden. */
export function songProblem(file: Pick<File, 'name' | 'size'>) {
  const ending = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!endings.includes(ending)) return 'Nur MP3, M4A oder WAV';
  return file.size > sizeLimit ? 'Lied ist größer als 64 MB' : null;
}

/** Länge in Sekunden. Kann das Gerät die Datei nicht lesen, bleibt sie offen. */
export function readDuration(file: File, patienceMs = 5000) {
  return new Promise<number | null>(resolve => {
    const audio = new Audio();
    const url = URL.createObjectURL(file);
    const finish = (seconds: number | null) => {
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(seconds);
    };
    const timer = window.setTimeout(() => finish(null), patienceMs);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) ? Math.round(audio.duration) || null : null);
    audio.onerror = () => finish(null);
    audio.src = url;
  });
}
