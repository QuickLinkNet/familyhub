import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryGame, isMemoryGame, MEMORY_DIFFICULTIES, MEMORY_THEMES, resolveMemoryPair } from '../src/features/games/memory/memoryData.ts';

test('every theme supports all four memory sizes', () => {
  for (const theme of MEMORY_THEMES) {
    assert.ok(theme.pairs.length >= 15);
    for (const difficulty of MEMORY_DIFFICULTIES) {
      const game = createMemoryGame(theme.id, difficulty.pairs, ['Mila', 'Timo'], () => 0.42);
      assert.equal(game.cards.length, difficulty.pairs * 2);
      const occurrences = new Map<string, number>();
      for (const card of game.cards) occurrences.set(card.id, (occurrences.get(card.id) ?? 0) + 1);
      assert.equal(occurrences.size, difficulty.pairs);
      assert.ok([...occurrences.values()].every(count => count === 2));
      assert.equal(isMemoryGame(game), true);
    }
  }
});

test('a match scores and keeps the turn', () => {
  const game = createMemoryGame('animals', 6, ['Mila', 'Timo'], () => 0.3);
  const first = game.cards[0];
  const second = game.cards.find(card => card.id === first.id && card.cardId !== first.cardId)!;
  const result = resolveMemoryPair({ ...game, flipped: [first.cardId, second.cardId], moves: 1 });
  assert.equal(result.isMatch, true);
  assert.equal(result.game.players[0].pairs, 1);
  assert.equal(result.game.currentPlayer, 0);
  assert.equal(result.game.matched.length, 2);
});

test('a miss passes the turn', () => {
  const game = createMemoryGame('nature', 6, ['Mila', 'Timo'], () => 0.7);
  const first = game.cards[0];
  const second = game.cards.find(card => card.id !== first.id)!;
  const result = resolveMemoryPair({ ...game, flipped: [first.cardId, second.cardId], moves: 1 });
  assert.equal(result.isMatch, false);
  assert.equal(result.game.currentPlayer, 1);
  assert.equal(result.game.matched.length, 0);
});

test('the last pair finishes the game', () => {
  const game = createMemoryGame('vehicles', 6, ['Mila'], () => 0.5);
  const first = game.cards[0];
  const second = game.cards.find(card => card.id === first.id && card.cardId !== first.cardId)!;
  const alreadyMatched = game.cards.filter(card => card.id !== first.id).map(card => card.cardId);
  const result = resolveMemoryPair({ ...game, matched: alreadyMatched, flipped: [first.cardId, second.cardId], moves: 6 });
  assert.equal(result.game.status, 'finished');
  assert.equal(result.game.matched.length, game.cards.length);
  assert.equal(result.game.players[0].pairs, 1);
});
