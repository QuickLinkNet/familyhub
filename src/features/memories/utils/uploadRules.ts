const megabyte = 1024 * 1024;

/** Was der Server annimmt. */
const formats = [
  { types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], endings: ['jpg', 'jpeg', 'png', 'webp', 'gif'], limit: 25 * megabyte, tooBig: 'Foto ist größer als 25 MB' },
  { types: ['video/mp4', 'video/quicktime', 'video/webm'], endings: ['mp4', 'mov', 'webm'], limit: 256 * megabyte, tooBig: 'Video ist größer als 256 MB' },
];

export const uploadAccept = formats.flatMap(format => format.types).join(',');

/** Grund, warum eine Datei gar nicht erst gesendet wird. Manche Geräte melden keinen Typ, dann zählt die Endung. */
export function uploadProblem(file: File) {
  const ending = file.name.split('.').pop()?.toLowerCase() ?? '';
  const format = formats.find(entry => (file.type ? entry.types.includes(file.type) : entry.endings.includes(ending)));
  if (!format) return 'Dieses Format geht nicht';
  return file.size > format.limit ? format.tooBig : null;
}
