import { knifflig } from './quiz/knifflig.ts';
import { leicht } from './quiz/leicht.ts';
import { mittel } from './quiz/mittel.ts';
import { QUIZ_LEVELS, type QuestionDraft, type QuizLevel, type QuizQuestion } from './quiz/model.ts';
import { nuss } from './quiz/nuss.ts';
import { schwer } from './quiz/schwer.ts';

export { DIFFICULTIES, QUIZ_CATEGORIES, type QuizLevel, type QuizQuestion } from './quiz/model.ts';

const decks: Record<QuizLevel, QuestionDraft[]> = { leicht, mittel, knifflig, nuss, schwer };

export const QUESTION_BANK: QuizQuestion[] = QUIZ_LEVELS.flatMap(difficulty => decks[difficulty].map(
  ([slug, category, prompt, answers, explanation]) => ({ id: `knobel-${slug}`, category, difficulty, prompt, answers, correctIndex: 0, explanation })
));
