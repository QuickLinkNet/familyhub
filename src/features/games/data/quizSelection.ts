import type { QuizLevel, QuizQuestion } from './ruecksitzQuiz';

export const QUIZ_RATINGS = [
  { id: 'easy', label: 'Zu leicht' },
  { id: 'good', label: 'Genau richtig' },
  { id: 'hard', label: 'Zu schwer' }
] as const;

export type QuizRating = typeof QUIZ_RATINGS[number]['id'];
export interface QuestionReview { rating?: QuizRating; excluded?: boolean }
export interface QuizQuestionHistory { reviews: Record<string, QuestionReview>; recent: string[] }

const recentLimit = 150;

export function readQuizQuestionHistory(value: unknown): QuizQuestionHistory {
  const saved = value && typeof value === 'object' ? value as Partial<QuizQuestionHistory> : {};
  const reviews = Object.fromEntries(Object.entries(saved.reviews ?? {}).flatMap(([id, entry]) => {
    if (!entry || typeof entry !== 'object') return [];
    const rating = QUIZ_RATINGS.find(item => item.id === entry.rating)?.id;
    return rating || entry.excluded === true ? [[id, { rating, excluded: entry.excluded === true }]] : [];
  }));
  const recent = Array.isArray(saved.recent) ? saved.recent.filter(id => typeof id === 'string').slice(-recentLimit) : [];
  return { reviews, recent };
}

export function rememberQuestion(recent: string[], id: string) {
  return [...recent.filter(entry => entry !== id), id].slice(-recentLimit);
}

export function shuffle<T>(values: readonly T[], random = Math.random): T[] {
  const result = values.slice();
  for (let index = result.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export function drawQuizQuestion(
  bank: readonly QuizQuestion[], level: QuizLevel, used: readonly string[], history: QuizQuestionHistory, random = Math.random
): QuizQuestion | null {
  const eligible = bank.filter(question => question.difficulty === level && !history.reviews[question.id]?.excluded);
  if (!eligible.length) return null;
  const usedIds = new Set(used);
  const unused = eligible.filter(question => !usedIds.has(question.id));
  const pool = unused.length ? unused : eligible;
  const poolIds = new Set(pool.map(question => question.id));
  const lastId = used.at(-1) ?? history.recent.at(-1);
  const lastCategory = bank.find(question => question.id === lastId)?.category;
  // Zuletzt Gespieltes wartet, bis gut die Hälfte der Stufe durch ist, auch über mehrere Partien hinweg.
  const recent = new Set(history.recent.filter(id => poolIds.has(id)).slice(-Math.max(8, Math.floor(pool.length * .6))));
  const fresh = pool.filter(question => question.id !== lastId && !recent.has(question.id));
  const different = pool.filter(question => question.id !== lastId);
  const candidates = fresh.length ? fresh : different.length ? different : pool;
  const weights = candidates.map(question => {
    const rating = history.reviews[question.id]?.rating;
    const feedbackWeight = rating === 'good' ? 3 : rating ? .3 : 1;
    return feedbackWeight * (question.category === lastCategory ? .35 : 1);
  });
  let ticket = random() * weights.reduce((sum, weight) => sum + weight, 0);
  const index = weights.findIndex(weight => (ticket -= weight) < 0);
  const question = candidates[index === -1 ? candidates.length - 1 : index];
  const answers = shuffle(question.answers.map((text, position) => ({ text, correct: position === question.correctIndex })), random);
  return { ...question, answers: answers.map(answer => answer.text), correctIndex: answers.findIndex(answer => answer.correct) };
}
