export const QUIZ_CATEGORIES = [
  { id: 'tiere', icon: '🐾', label: 'Tiere' },
  { id: 'rechnen', icon: '🔢', label: 'Zahlen' },
  { id: 'natur', icon: '🌿', label: 'Natur & Körper' },
  { id: 'welt', icon: '🌍', label: 'Länder & Städte' },
  { id: 'geschichte', icon: '🏰', label: 'Früher' },
  { id: 'sprache', icon: '📚', label: 'Wörter' },
  { id: 'alltag', icon: '⚽', label: 'Alltag & Sport' },
  { id: 'weltall', icon: '🚀', label: 'Weltall' },
  { id: 'dinos', icon: '🦖', label: 'Dinos & Urzeit' },
  { id: 'technik', icon: '💡', label: 'Technik' },
  { id: 'essen', icon: '🍕', label: 'Essen & Trinken' },
  { id: 'kunst', icon: '🎨', label: 'Kunst' },
  { id: 'raetsel', icon: '🧩', label: 'Rätsel & Logik' },
  { id: 'unterwegs', icon: '🗺️', label: 'Unterwegs' },
  { id: 'musik', icon: '🎵', label: 'Musik' },
  { id: 'meer', icon: '🌊', label: 'Meer & Strand' },
  { id: 'detektive', icon: '🕵️', label: 'Detektiv' },
  { id: 'familie', icon: '🫶', label: 'Familienrunde' },
  { id: 'magie', icon: '✨', label: 'Zauber & Tricks' }
] as const;

export type QuizCategory = typeof QUIZ_CATEGORIES[number]['id'];

/** Die Namen stehen in gespeicherten Partien. Neue Stufen kommen dazu, vorhandene behalten ihren Namen. */
export const QUIZ_LEVELS = ['leicht', 'mittel', 'knifflig', 'nuss', 'schwer'] as const;
export type QuizLevel = typeof QUIZ_LEVELS[number];

/** `thinkFirst`: Die Antworten bleiben verdeckt, bis jemand sie aufdeckt. */
export interface QuizDifficulty { id: QuizLevel; icon: string; label: string; age: string; hint: string; thinkFirst: boolean }

export const DIFFICULTIES: readonly QuizDifficulty[] = [
  { id: 'leicht', icon: '🐣', label: 'Leicht', age: 'ab 5', hint: 'kurz und zum Vorlesen', thinkFirst: false },
  { id: 'mittel', icon: '🐰', label: 'Mittel', age: 'ab 7', hint: 'zwei Schritte mitdenken', thinkFirst: false },
  { id: 'knifflig', icon: '🦊', label: 'Knifflig', age: 'ab 9', hint: 'Hinweise kombinieren', thinkFirst: true },
  { id: 'nuss', icon: '🐿️', label: 'Harte Nuss', age: 'ab 12', hint: 'um mehrere Ecken denken', thinkFirst: true },
  { id: 'schwer', icon: '🦉', label: 'Schwer', age: 'Erwachsene', hint: 'mehrstufige Denksportaufgaben', thinkFirst: true }
];

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: QuizLevel;
  prompt: string;
  answers: string[];
  correctIndex: number;
  explanation: string;
}

/** Die erste Antwort ist die richtige, gemischt wird beim Austeilen. */
export type QuestionDraft = [slug: string, category: QuizCategory, prompt: string, answers: [string, string, string, string], explanation: string];
