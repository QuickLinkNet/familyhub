/** Der Weg durch die Landschaft in zwei Formaten. */
export const trailFormats = {
  wide: { width: 1020, height: 450, stroke: 30, maxStones: 99, path: 'M60 392C190 440 300 420 372 372S470 296 590 318s190 34 250-26-40-92-140-104 -120-70-20-96 130-26 178-34' },
  compact: { width: 354, height: 260, stroke: 17, maxStones: 10, path: 'M28 224C90 250 140 232 176 206s64-46 112-32 50-34 6-54-70-34-18-54 30-8 46-14' },
} as const;

export type TrailFormat = keyof typeof trailFormats;

const lines = new Map<TrailFormat, SVGPathElement>();

/** Punkt auf dem Weg in Prozent der Zeichenfläche. `share` läuft von 0 bis 1. */
export function trailPoint(format: TrailFormat, share: number) {
  const { path, width, height } = trailFormats[format];
  let line = lines.get(format);
  if (!line) {
    line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', path);
    lines.set(format, line);
  }
  const point = line.getPointAtLength(line.getTotalLength() * Math.min(1, Math.max(0, share)));
  return { left: `${(point.x / width) * 100}%`, top: `${(point.y / height) * 100}%` };
}

/** Jeder Schritt ein Stein, bei langen Wegen nur jeder fünfte oder zehnte. */
export function stoneSteps(target: number, maxStones: number) {
  const every = Math.max(target <= 20 ? 1 : target <= 50 ? 5 : 10, Math.ceil(target / maxStones));
  return Array.from({ length: Math.ceil(target / every) - 1 }, (_, index) => (index + 1) * every);
}
