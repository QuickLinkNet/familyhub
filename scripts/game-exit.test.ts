import assert from 'node:assert/strict';
import test from 'node:test';
import { leaveGameState, leavesGame, wantsToLeave } from '../src/features/games/utils/gameExit.ts';

const leaves = (from: string, to: string) => {
  const place = (path: string) => { const { pathname, search } = new URL(path, 'https://example.org'); return { pathname, search }; };
  return leavesGame(place(from), place(to));
};

test('Aus einem Spiel heraus wird gefragt', () => {
  assert.equal(leaves('/games/sternhafen', '/games'), true);
  assert.equal(leaves('/games/play/balloons', '/games'), true);
  assert.equal(leaves('/games/memory', '/tasks'), true);
  assert.equal(leaves('/games/sternhafen-demo', '/games/library-demo'), true);
});

test('Aus einer laufenden Runde zurück zum Start wird gefragt, beim Beginnen nicht', () => {
  assert.equal(leaves('/games/play/balloons?modus=jagd', '/games/play/balloons'), true);
  assert.equal(leaves('/games/play/balloons', '/games/play/balloons?modus=jagd'), false);
});

test('Zwischen Spielen, von der Übersicht und beim Abmelden wird nicht gefragt', () => {
  assert.equal(leaves('/games/safari', '/games/play/balloons'), false);
  assert.equal(leaves('/games', '/'), false);
  assert.equal(leaves('/games/quiz', '/login'), false);
});

test('Der Knopf nach dem Spielende geht direkt', () => {
  assert.equal(wantsToLeave(leaveGameState), true);
  assert.equal(wantsToLeave(null), false);
  assert.equal(wantsToLeave({ from: '/games' }), false);
});
