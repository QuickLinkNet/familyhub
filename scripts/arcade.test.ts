import assert from 'node:assert/strict';
import test from 'node:test';
import { canMatch, findNumberHint, numberLevel, numberLevelCount, removePair } from '../src/features/games/arcade/numberPuzzle.ts';
import { cloudCells, cloudColumns, cloudLevel, cloudLevelCount, cloudRows, cloudStep, landing } from '../src/features/games/arcade/cloudPuzzle.ts';

test('all 30 number puzzles start with a legal solution', () => {
  const seen = new Set<string>();
  for (let level = 0; level < numberLevelCount; level++) {
    const puzzle = numberLevel(level);
    const code = puzzle.cells.join(',');
    assert.ok(!seen.has(code), `Duplicate level ${level + 1}`);
    seen.add(code);
    let cells = puzzle.cells;
    for (let moves = 0; cells.some(Boolean); moves++) {
      assert.ok(moves < puzzle.cells.length / 2);
      const pair = findNumberHint(puzzle, cells);
      assert.ok(pair, `Level ${level + 1}, move ${moves + 1}`);
      assert.ok(canMatch(puzzle, cells, ...pair));
      cells = removePair(cells, pair);
    }
  }
});

test('connection rules do not jump over occupied tiles or add tens in starter levels', () => {
  const puzzle = { columns: 3, cells: [3, 5, 7, 0, 0, 3], open: false, tens: true };
  assert.equal(canMatch(puzzle, puzzle.cells, 0, 2), false);
  assert.equal(canMatch(puzzle, [3, 0, 7, 0, 0, 3], 0, 2), true);
  assert.equal(canMatch({ ...puzzle, tens: false }, [3, 0, 7, 0, 0, 3], 0, 2), false);
  assert.equal(canMatch(puzzle, puzzle.cells, 0, 5), false);
  assert.equal(canMatch({ ...puzzle, open: true }, puzzle.cells, 0, 5), true);
});

test('the first cloud mission is winnable on its first placement', () => {
  const start = cloudLevel(0);
  assert.equal(landing(start).y, cloudRows - 1);
  const won = cloudStep(start, 'drop');
  assert.equal(won.status, 'won');
  assert.equal(won.bridges, 1);
  assert.equal(cloudStep(won, 'left'), won);
});

test('all 18 cloud scaffolds admit a clear and rotations stay inside the board', () => {
  for (let level = 0; level < cloudLevelCount; level++) {
    let state = cloudLevel(level);
    const rotated = cloudStep(state, 'rotate');
    assert.ok(cloudCells(rotated.piece).every(([x, y]) => x >= 0 && x < cloudColumns && y >= 0 && y < cloudRows));
    const bottom = state.board.slice(-cloudColumns);
    const gap = bottom.indexOf(0);
    while (state.piece.x !== gap) {
      const shifted = cloudStep(state, state.piece.x > gap ? 'left' : 'right');
      assert.notEqual(shifted, state);
      state = shifted;
    }
    const cleared = cloudStep(state, 'drop');
    assert.equal(cleared.bridges, 1, `Mission ${level + 1}`);
    if (cleared.status === 'playing') {
      assert.equal(cleared.turn, 1);
      assert.equal(cleared.piece.shape, state.next);
      assert.ok(cleared.board.slice(0, cloudColumns).every(cell => cell === 0));
    }
  }
});
