import assert from 'node:assert/strict';
import test from 'node:test';
import { levelRecipes } from '../src/features/games/sternhafen/levels.ts';
import { applySlide, hasLaunched, parsePuzzle, slideRange, solvePuzzle, validPositions } from '../src/features/games/sternhafen/puzzle.ts';
import { readUsedTips, tipsLeft, tipsPerRound } from '../src/features/games/sternhafen/tips.ts';

test('all 60 original levels have the documented shortest solution', () => {
  const seen = new Set<string>();
  assert.equal(levelRecipes.length, 60);
  for (const [index, [minimum, recipe]] of levelRecipes.entries()) {
    const level = `Level ${index + 1}`;
    assert.match(recipe, /^[456][ESWN][0-5][0-4]( (?:[HV][0-5][0-4][23]|X[0-5][0-5]))*$/);
    const [header, ...tokens] = recipe.split(' ');
    const canonical = [header, ...tokens.sort()].join(' ');
    assert.ok(!seen.has(canonical), `${level} is unique`);
    seen.add(canonical);
    const puzzle = parsePuzzle(recipe);
    assert.ok(puzzle.pieces.every(piece => piece.lane < puzzle.size), level);
    assert.ok(tokens.filter(token => token.startsWith('X')).every(token =>
      Number(token[1]) < puzzle.size && Number(token[2]) < puzzle.size), level);
    assert.ok(validPositions(puzzle, puzzle.start), level);
    assert.equal(hasLaunched(puzzle, puzzle.start), false, level);
    const solution = solvePuzzle(puzzle, puzzle.start);
    assert.ok(solution && solution.length === minimum, `${level}: expected ${minimum} moves`);
    let positions = puzzle.start;
    for (const move of solution) {
      const previous = positions;
      positions = applySlide(puzzle, positions, move);
      assert.notEqual(positions, previous, level);
      assert.ok(validPositions(puzzle, positions), level);
      assert.deepEqual(applySlide(puzzle, positions, { piece: move.piece, to: previous[move.piece] }), previous);
    }
    assert.ok(hasLaunched(puzzle, positions), level);
  }
});

test('beginner levels teach movement while milestone levels require planning', () => {
  assert.deepEqual(levelRecipes.slice(0, 3).map(([moves]) => moves), [1, 2, 2]);
  assert.ok(levelRecipes[14][0] >= 8);
  assert.ok(levelRecipes[29][0] >= 18);
  assert.ok(levelRecipes[59][0] >= 24);
});

test('slides stop at their first blocker and reject invalid destinations', () => {
  const blocked = parsePuzzle('6E10 V302');
  assert.deepEqual(slideRange(blocked, blocked.start, 0), { minimum: 0, maximum: 1 });
  assert.equal(applySlide(blocked, blocked.start, { piece: 0, to: 4 }), blocked.start);
  assert.equal(applySlide(blocked, blocked.start, { piece: 0, to: 0.5 }), blocked.start);
  assert.equal(applySlide(blocked, blocked.start, { piece: 2, to: 0 }), blocked.start);
  const meteor = parsePuzzle('6E10 X23 V302');
  assert.deepEqual(slideRange(meteor, meteor.start, 1), { minimum: 0, maximum: 0 });
  assert.equal(validPositions(blocked, [0, -1]), false);
  assert.equal(validPositions(blocked, [2, 0]), false);
});

test('each round allows two tips and a damaged save cannot add more', () => {
  assert.equal(tipsPerRound, 2);
  assert.deepEqual([undefined, 0, 1, 2, 7].map(used => tipsLeft(used)), [2, 2, 1, 0, 0]);
  assert.deepEqual(readUsedTips({ 0: 1, 4: 2, 5: 9, 6: -3, 7: '2', 8: 1.5, 60: 1, x: 1 }, 60), { 0: 1, 4: 2, 5: 2 });
  assert.deepEqual([undefined, null, 'alt', []].map(stored => readUsedTips(stored, 60)), [{}, {}, {}, {}]);
});
