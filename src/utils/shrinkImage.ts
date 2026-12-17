const accepted = ['image/jpeg', 'image/png', 'image/webp'];
export const photoAccept = accepted.join(',');
const maxFileSize = 8 * 1024 * 1024;

const loadImage = (file: File) => createImageBitmap(file, { imageOrientation: 'from-image' })
  .catch(() => { throw new Error('Dieses Bild lässt sich nicht lesen. Nimm bitte ein anderes.'); });

/** Foto vor dem Hochladen prüfen und auf eine längste Seite verkleinern. Fehlertexte sind für Menschen. */
export async function shrinkImage(file: File, longestSide = 1600): Promise<Blob> {
  if (!accepted.includes(file.type)) throw new Error('Nur JPG, PNG oder WebP. Diese Datei passt nicht.');
  if (file.size > maxFileSize) throw new Error('Das Foto ist größer als 8 MB. Nimm bitte ein kleineres.');
  const image = await loadImage(file);
  const scale = Math.min(1, longestSide / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) { image.close(); return file; }
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.86));
  return blob ?? file;
}
