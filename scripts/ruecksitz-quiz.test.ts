import assert from 'node:assert/strict';
import test from 'node:test';
import { DIFFICULTIES, QUESTION_BANK, QUIZ_CATEGORIES } from '../src/features/games/data/ruecksitzQuiz.ts';
import { QUIZ_LEVELS, type QuizLevel } from '../src/features/games/data/quiz/model.ts';
import { drawQuizQuestion, readQuizQuestionHistory, rememberQuestion } from '../src/features/games/data/quizSelection.ts';

const empty = { reviews: {}, recent: [] };
const deck = (level: QuizLevel) => QUESTION_BANK.filter(question => question.difficulty === level);

test('five well stocked decks contain unique questions and four distinct choices', () => {
  assert.equal(QUESTION_BANK.length, 200);
  assert.equal(new Set(QUESTION_BANK.map(question => question.id)).size, 200);
  assert.equal(new Set(QUESTION_BANK.map(question => question.prompt)).size, 200);
  assert.deepEqual(DIFFICULTIES.map(level => level.id), QUIZ_LEVELS);
  for (const { id } of DIFFICULTIES) assert.ok(deck(id).length >= 35, id);
  for (const question of QUESTION_BANK) {
    assert.ok(QUIZ_CATEGORIES.some(category => category.id === question.category), question.id);
    assert.equal(new Set(question.answers).size, 4, question.id);
    assert.ok(question.answers[question.correctIndex], question.id);
    assert.ok(question.explanation, question.id);
  }
});

test('every deal stays in its difficulty and preserves the correct answer after shuffling', () => {
  for (const { id } of DIFFICULTIES) {
    const used: string[] = [];
    for (let count = 0; count < deck(id).length; count++) {
      const question = drawQuizQuestion(QUESTION_BANK, id, used, empty, () => .53);
      assert.ok(question);
      assert.equal(question.difficulty, id);
      assert.ok(!used.includes(question.id));
      const original = QUESTION_BANK.find(item => item.id === question.id);
      assert.ok(original);
      assert.deepEqual([...question.answers].sort(), [...original.answers].sort());
      assert.equal(question.answers[question.correctIndex], original.answers[original.correctIndex]);
      used.push(question.id);
    }
    const next = drawQuizQuestion(QUESTION_BANK, id, used, empty, () => .99);
    assert.ok(next);
    assert.notEqual(next.id, used.at(-1));
  }
});

test('exclusion is absolute and restoring a question returns it to its original tier', () => {
  const bank = QUESTION_BANK.slice(0, 3);
  const reviews = Object.fromEntries(bank.map(question => [question.id, { excluded: true, rating: 'good' } as const]));
  assert.equal(drawQuizQuestion(bank, 'leicht', [], { reviews, recent: [] }), null);
  const id = bank[0].id;
  assert.equal(drawQuizQuestion(bank, 'leicht', [], { reviews: { ...reviews, [id]: { excluded: false } }, recent: [] })?.id, id);
  assert.equal(drawQuizQuestion(bank, 'schwer', [], empty), null);
});

test('recent questions wait behind fresh ones and ratings survive storage round-trip', () => {
  const [first, second, third] = QUESTION_BANK;
  const saved = readQuizQuestionHistory(JSON.parse(JSON.stringify({
    reviews: { [first.id]: { rating: 'good' }, [second.id]: { rating: 'easy' }, [third.id]: { rating: 'impossible' } },
    recent: rememberQuestion([first.id, second.id], first.id)
  })));
  assert.deepEqual(saved.recent, [second.id, first.id]);
  assert.equal(saved.reviews[first.id].rating, 'good');
  assert.equal(saved.reviews[third.id], undefined);
  assert.equal(drawQuizQuestion([first, second, third], 'leicht', [], saved, () => 0)?.id, third.id);
  const rated = { ...saved, recent: [] };
  assert.equal(drawQuizQuestion([first, second], 'leicht', [], rated, () => .55)?.id, first.id);
});

test('a family that plays again and again sees at least half a deck before anything returns', () => {
  for (const { id } of DIFFICULTIES) {
    let recent: string[] = [];
    for (let game = 0; game < 12; game++) {
      const question = drawQuizQuestion(QUESTION_BANK, id, [], { reviews: {}, recent });
      assert.ok(question && !recent.includes(question.id));
      recent = rememberQuestion(recent, question.id);
    }
  }
});

test('the levels saved on family devices still exist', () => {
  for (const level of ['leicht', 'mittel', 'knifflig', 'schwer']) assert.ok(DIFFICULTIES.some(entry => entry.id === level));
});
