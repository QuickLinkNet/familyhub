import assert from 'node:assert/strict';
import test from 'node:test';
import { cloudCells, cloudColumns, cloudLevel, cloudLevelCount, cloudRows, cloudStep, landing } from '../src/features/games/arcade/cloudPuzzle.ts';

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
