import assert from 'node:assert/strict';
import test from 'node:test';
import { canMatch, findNumberHint, lanternIsLit, numberLevel, numberLevelCount, numberStart, numberStep, numberWon } from '../src/features/games/arcade/numberPuzzle.ts';
import { cloudCells, cloudColumns, cloudLevel, cloudLevelCount, cloudRows, cloudStep, landing } from '../src/features/games/arcade/cloudPuzzle.ts';

test('all 30 number puzzles start with a legal solution', () => {
  const seen = new Set<string>();
  for (let level = 0; level < numberLevelCount; level++) {
    const puzzle = numberLevel(level);
    const code = puzzle.cells.join(',');
    assert.ok(!seen.has(code), `Duplicate level ${level + 1}`);
    seen.add(code);
    let board = numberStart(puzzle);
    for (let moves = 0; !numberWon(puzzle, board); moves++) {
      assert.ok(moves < puzzle.cells.length / 2 + puzzle.slides);
      const move = findNumberHint(puzzle, board);
      assert.ok(move, `Level ${level + 1}, move ${moves + 1}`);
      const next = numberStep(puzzle, board, move);
      assert.notEqual(next, board, `Level ${level + 1}, move ${moves + 1}`);
      board = next;
    }
  }
});

test('sliding costs one charge and cannot jump, wrap rows or replace occupied tiles', () => {
  const puzzle = numberLevel(3);
  const board = numberStart(puzzle);
  assert.equal(canMatch(puzzle, board.cells, 0, 5), false);
  assert.equal(numberStep(puzzle, board, { kind: 'slide', from: 0, to: 2 }), board);
  const atEdge = { ...board, cells: [0, 0, 0, 1, 0, 1, 2, 0, 0, 0, 2, 0] };
  assert.equal(numberStep(puzzle, atEdge, { kind: 'slide', from: 3, to: 4 }), atEdge);
  assert.equal(numberStep(puzzle, board, { kind: 'slide', from: 5, to: 6 }), board);
  const next = numberStep(puzzle, board, { kind: 'slide', from: 0, to: 1 });
  assert.equal(next.slides, 0);
  assert.equal(next.cells[0], 0);
  assert.equal(next.cells[1], 1);
  assert.equal(canMatch(puzzle, next.cells, 1, 5), true);
  assert.equal(numberStep(puzzle, next, { kind: 'slide', from: 1, to: 0 }), next);
});

test('lanterns must be crossed by a matching spark for a win', () => {
  const puzzle = numberLevel(5);
  const board = numberStart(puzzle);
  const cleared = numberStep(puzzle, board, { kind: 'pair', from: 4, to: 7 });
  assert.equal(lanternIsLit(cleared, 1), false);
  assert.deepEqual(findNumberHint(puzzle, cleared), { kind: 'pair', from: 0, to: 3 });
  const lit = numberStep(puzzle, cleared, { kind: 'pair', from: 0, to: 3 });
  assert.equal(lanternIsLit(lit, 1), true);
  const finished = numberStep(puzzle, lit, { kind: 'pair', from: 8, to: 9 });
  assert.equal(numberWon(puzzle, finished), true);
  assert.equal(numberWon(puzzle, { ...finished, lit: 0 }), false);
});
test('connection rules do not jump over occupied tiles or add tens in starter levels', () => {
  const puzzle = { columns: 3, cells: [3, 5, 7, 0, 0, 3], open: false, tens: true };
  assert.equal(canMatch(puzzle, puzzle.cells, 0, 2), false);
  assert.equal(canMatch(puzzle, [3, 0, 7, 0, 0, 3], 0, 2), true);
  assert.equal(canMatch({ ...puzzle, tens: false }, [3, 0, 7, 0, 0, 3], 0, 2), false);
  assert.equal(canMatch(puzzle, puzzle.cells, 0, 5), false);
  assert.equal(canMatch({ ...puzzle, open: true }, puzzle.cells, 0, 5), true);
});

test('the first ten tutorial starts with a visible and legal three-seven pair', () => {
  const puzzle = numberLevel(6);
  const board = numberStart(puzzle);
  const move = findNumberHint(puzzle, board);
  assert.deepEqual(move, { kind: 'pair', from: 0, to: 3 });
  assert.equal(board.cells[0], 3);
  assert.equal(board.cells[3], 7);
  assert.notEqual(numberStep(puzzle, board, move), board);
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
