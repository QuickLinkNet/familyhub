import { parsePuzzle, pieceCell, solvePuzzle } from '../src/features/games/sternhafen/puzzle.ts';

// Deterministic placements from scratch. No imported puzzle layouts.
let seed = 193701;
const random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const pick = (limit) => Math.floor(random() * limit);

function candidate(size, dense, turn) {
  const exit = ['E', 'S', 'W', 'N'][turn % 4];
  const positive = exit === 'E' || exit === 'S';
  const axis = exit === 'E' || exit === 'W' ? 'H' : 'V';
  const lane = 1 + pick(size - 2);
  const position = positive ? pick(Math.max(1, size - 3)) : 1 + pick(Math.max(1, size - 3));
  const used = new Set([pieceCell(size, { axis, lane }, position), pieceCell(size, { axis, lane }, position + 1)]);
  const tokens = [`${size}${exit}${lane}${position}`];
  const goals = dense ? 7 + pick(size - 1) : 1 + pick(size + 1);
  const walls = random() < .38 ? 1 + pick(size === 6 ? 2 : 1) : 0;
  for (let index = 0; index < walls; index++) {
    const row = pick(size);
    const column = pick(size);
    if ((axis === 'H' ? row : column) === lane || used.has(row * size + column)) continue;
    used.add(row * size + column);
    tokens.push(`X${row}${column}`);
  }
  for (let attempt = 0, count = 0; attempt < goals * 18 && count < goals; attempt++) {
    const alignment = pick(2) ? 'H' : 'V';
    const track = pick(size);
    if (alignment === axis && track === lane) continue;
    const length = random() < .3 ? 3 : 2;
    const place = pick(size - length + 1);
    const cells = Array.from({ length }, (_, offset) => pieceCell(size, { axis: alignment, lane: track }, place + offset));
    if (cells.some(cell => used.has(cell))) continue;
    cells.forEach(cell => used.add(cell));
    tokens.push(`${alignment}${track}${place}${length}`);
    count++;
  }
  return tokens.join(' ');
}

const targets = [
  ...[2, 2, 3].map(depth => [4, depth, depth]),
  ...[3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9].map(depth => [5, depth, depth + 1]),
  ...[8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 14, 17].map(depth => [6, depth, depth + 2]),
  ...[12, 13, 13, 14, 14, 15, 15, 16, 16, 17, 18, 18, 17, 18, 19].map(depth => [6, depth, depth + 3]),
  ...[17, 18, 17, 18, 19, 18, 18, 19, 18, 19, 19, 20, 20, 21, 22].map(depth => [6, depth, depth + 6])
];

const found = ['4E10', '4E10 V302', '4S10 H302'];
found.forEach((recipe, index) => console.log(`  [${index === 0 ? 1 : 2}, '${recipe}'], // ${index + 1}`));
const seen = new Set(found);
for (const [index, [size, min, max]] of targets.entries()) {
  let match = '';
  let depth = 0;
  for (let attempt = 0; attempt < (index < 39 ? 16000 : 160000); attempt++) {
    const recipe = candidate(size, min >= 7, index);
    const [header, ...tokens] = recipe.split(' ');
    const canonical = [header, ...tokens.sort()].join(' ');
    if (seen.has(canonical)) continue;
    seen.add(canonical);
    const puzzle = parsePuzzle(recipe);
    const path = solvePuzzle(puzzle, puzzle.start, 8000);
    if (path && path.length >= min && path.length <= max) {
      match = recipe;
      depth = path.length;
      break;
    }
  }
  if (!match) throw new Error(`Kein Level gefunden: ${found.length + 1} (${size}, ${min}–${max})`);
  found.push(match);
  console.log(`  [${depth}, '${match}'], // ${found.length}`);
}
