export type QuizLevel = 'leicht' | 'mittel' | 'knifflig' | 'schwer';

export type QuizCategory =
  | 'tiere'
  | 'rechnen'
  | 'welt'
  | 'natur'
  | 'sprache'
  | 'alltag'
  | 'weltall'
  | 'dinos'
  | 'technik'
  | 'essen'
  | 'geschichte'
  | 'kunst'
  | 'raetsel'
  | 'flaggen';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: QuizLevel;
  prompt: string;
  answers: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_CATEGORIES: ReadonlyArray<{ id: QuizCategory; icon: string; label: string }> = [
  { id: 'tiere', icon: '🐾', label: 'Tiere' },
  { id: 'rechnen', icon: '🔢', label: 'Zahlen' },
  { id: 'welt', icon: '🌍', label: 'Welt' },
  { id: 'natur', icon: '🌿', label: 'Natur & Körper' },
  { id: 'sprache', icon: '📚', label: 'Sprache & Bücher' },
  { id: 'alltag', icon: '⚽', label: 'Alltag & Sport' },
  { id: 'weltall', icon: '🚀', label: 'Weltall' },
  { id: 'dinos', icon: '🦖', label: 'Dinos & Urzeit' },
  { id: 'technik', icon: '💡', label: 'Technik & Erfindungen' },
  { id: 'essen', icon: '🍕', label: 'Essen & Trinken' },
  { id: 'geschichte', icon: '🏰', label: 'Geschichte' },
  { id: 'kunst', icon: '🎨', label: 'Musik & Kunst' },
  { id: 'raetsel', icon: '🧩', label: 'Rätsel & Logik' },
  { id: 'flaggen', icon: '🚩', label: 'Flaggen' }
];

export const DIFFICULTIES: ReadonlyArray<{ id: QuizLevel; icon: string; label: string; hint: string }> = [
  { id: 'leicht', icon: '🐣', label: 'Leicht', hint: 'ab 5 Jahren' },
  { id: 'mittel', icon: '🐰', label: 'Mittel', hint: 'ab 7 Jahren' },
  { id: 'knifflig', icon: '🦊', label: 'Knifflig', hint: 'ab 8 Jahren' },
  { id: 'schwer', icon: '🦉', label: 'Schwer', hint: 'für Erwachsene' }
];

export const QUESTION_BANK: QuizQuestion[] = [
  { id: 'tiere-1', category: 'tiere', difficulty: 'leicht', prompt: 'Welches Tier schläft im Winter ganz lange?', answers: ['Bär', 'Hund', 'Pferd', 'Huhn'], correctIndex: 0, explanation: 'Viele Bären halten im Winter eine lange Ruhephase.' },
  { id: 'tiere-2', category: 'tiere', difficulty: 'mittel', prompt: 'Wie viele Beine hat eine Spinne?', answers: ['8', '6', '10', '4'], correctIndex: 0, explanation: 'Spinnen gehören zu den Spinnentieren und haben acht Beine.' },
  { id: 'rechnen-1', category: 'rechnen', difficulty: 'leicht', prompt: 'Was ist 4 + 3?', answers: ['7', '6', '8', '5'], correctIndex: 0, explanation: 'Vier plus drei ergibt sieben.' },
  { id: 'rechnen-2', category: 'rechnen', difficulty: 'mittel', prompt: 'Was ist 6 × 3?', answers: ['18', '15', '21', '16'], correctIndex: 0, explanation: 'Sechs mal drei ergibt achtzehn.' },
  { id: 'welt-1', category: 'welt', difficulty: 'leicht', prompt: 'In welcher Stadt steht der Eiffelturm?', answers: ['Paris', 'Berlin', 'Rom', 'Madrid'], correctIndex: 0, explanation: 'Der Eiffelturm steht in Paris.' },
  { id: 'welt-2', category: 'welt', difficulty: 'mittel', prompt: 'Welcher Ozean ist der größte?', answers: ['Pazifik', 'Atlantik', 'Indischer Ozean', 'Arktischer Ozean'], correctIndex: 0, explanation: 'Der Pazifik ist der größte Ozean der Erde.' },
  { id: 'natur-1', category: 'natur', difficulty: 'leicht', prompt: 'Was brauchen Pflanzen zum Wachsen?', answers: ['Sonnenlicht', 'Mondlicht', 'Musik', 'Zucker'], correctIndex: 0, explanation: 'Pflanzen brauchen unter anderem Licht, Wasser und Nährstoffe.' },
  { id: 'natur-2', category: 'natur', difficulty: 'mittel', prompt: 'Was passiert mit Wasser im Gefrierfach?', answers: ['Es wird zu Eis', 'Es wird zu Dampf', 'Es wird bunt', 'Es verschwindet'], correctIndex: 0, explanation: 'Bei Frost gefriert Wasser zu Eis.' },
  { id: 'sprache-1', category: 'sprache', difficulty: 'leicht', prompt: 'Was ist das Gegenteil von „lang“?', answers: ['Kurz', 'Breit', 'Dick', 'Groß'], correctIndex: 0, explanation: 'Das Gegenteil von lang ist kurz.' },
  { id: 'sprache-2', category: 'sprache', difficulty: 'mittel', prompt: 'Was reimt sich auf „Haus“?', answers: ['Maus', 'Brot', 'Sonne', 'Fisch'], correctIndex: 0, explanation: 'Haus und Maus enden mit demselben Klang.' },
  { id: 'alltag-1', category: 'alltag', difficulty: 'leicht', prompt: 'Wie viele Tage hat eine Woche?', answers: ['7', '5', '10', '3'], correctIndex: 0, explanation: 'Eine Woche hat sieben Tage.' },
  { id: 'alltag-2', category: 'alltag', difficulty: 'mittel', prompt: 'Wie viele Spieler hat eine Fußballmannschaft auf dem Feld?', answers: ['11', '5', '7', '20'], correctIndex: 0, explanation: 'Mit Torwart stehen normalerweise elf Spieler auf dem Feld.' },
  { id: 'weltall-1', category: 'weltall', difficulty: 'leicht', prompt: 'Was ist die Sonne?', answers: ['Ein Stern', 'Ein Planet', 'Ein Mond', 'Eine Wolke'], correctIndex: 0, explanation: 'Die Sonne ist ein Stern und unser nächster Stern.' },
  { id: 'weltall-2', category: 'weltall', difficulty: 'mittel', prompt: 'Welcher Planet hat besonders große Ringe?', answers: ['Saturn', 'Erde', 'Mars', 'Venus'], correctIndex: 0, explanation: 'Saturn ist für sein auffälliges Ringsystem bekannt.' },
  { id: 'dinos-1', category: 'dinos', difficulty: 'leicht', prompt: 'Wie kamen Dino-Babys auf die Welt?', answers: ['Aus Eiern', 'Aus Samen', 'Aus Wolken', 'Aus Vulkanen'], correctIndex: 0, explanation: 'Dinosaurier legten Eier.' },
  { id: 'dinos-2', category: 'dinos', difficulty: 'mittel', prompt: 'Welcher Dino ist für seine winzigen Arme bekannt?', answers: ['T-Rex', 'Triceratops', 'Brachiosaurus', 'Stegosaurus'], correctIndex: 0, explanation: 'Der Tyrannosaurus Rex hatte im Verhältnis sehr kurze Arme.' },
  { id: 'technik-1', category: 'technik', difficulty: 'leicht', prompt: 'Was zieht Büroklammern an?', answers: ['Ein Magnet', 'Holz', 'Ein Schwamm', 'Ein Teddy'], correctIndex: 0, explanation: 'Büroklammern aus Metall werden von Magneten angezogen.' },
  { id: 'technik-2', category: 'technik', difficulty: 'mittel', prompt: 'Womit sieht der Fahrer, was hinter dem Auto ist?', answers: ['Rückspiegel', 'Taschenlampe', 'Fernrohr', 'Radio'], correctIndex: 0, explanation: 'Der Rückspiegel zeigt den Bereich hinter dem Auto.' },
  { id: 'essen-1', category: 'essen', difficulty: 'leicht', prompt: 'Woraus wird Käse gemacht?', answers: ['Milch', 'Wasser', 'Orangen', 'Gras'], correctIndex: 0, explanation: 'Käse wird meistens aus Milch hergestellt.' },
  { id: 'essen-2', category: 'essen', difficulty: 'mittel', prompt: 'Woraus wird Popcorn gemacht?', answers: ['Mais', 'Reis', 'Kartoffeln', 'Brot'], correctIndex: 0, explanation: 'Popcorn entsteht aus besonderen Maiskörnern.' },
  { id: 'geschichte-1', category: 'geschichte', difficulty: 'leicht', prompt: 'Wo wohnten Ritter?', answers: ['In einer Burg', 'Im Hochhaus', 'Im Wohnwagen', 'Auf einem Schiff'], correctIndex: 0, explanation: 'Burgen waren befestigte Wohnsitze vieler Ritter.' },
  { id: 'geschichte-2', category: 'geschichte', difficulty: 'mittel', prompt: 'Wozu wurden die Pyramiden in Ägypten gebaut?', answers: ['Als Gräber für Könige', 'Als Kaufhäuser', 'Als Schwimmbäder', 'Als Schulen'], correctIndex: 0, explanation: 'Die großen Pyramiden waren Grabmäler für Pharaonen.' },
  { id: 'kunst-1', category: 'kunst', difficulty: 'leicht', prompt: 'Welches Instrument hat schwarze und weiße Tasten?', answers: ['Klavier', 'Trommel', 'Trompete', 'Geige'], correctIndex: 0, explanation: 'Ein Klavier hat weiße und schwarze Tasten.' },
  { id: 'kunst-2', category: 'kunst', difficulty: 'mittel', prompt: 'Welche Farbe entsteht aus Gelb und Blau?', answers: ['Grün', 'Lila', 'Orange', 'Braun'], correctIndex: 0, explanation: 'Gelb und Blau ergeben beim Mischen Grün.' },
  { id: 'raetsel-1', category: 'raetsel', difficulty: 'leicht', prompt: 'Was wird nasser, je mehr es trocknet?', answers: ['Ein Handtuch', 'Die Sonne', 'Ein Feuer', 'Ein Eiswürfel'], correctIndex: 0, explanation: 'Ein Handtuch nimmt beim Trocknen Wasser auf.' },
  { id: 'raetsel-2', category: 'raetsel', difficulty: 'mittel', prompt: 'Was ist schwerer: ein Kilo Federn oder ein Kilo Steine?', answers: ['Beide sind gleich schwer', 'Die Steine', 'Die Federn', 'Das kommt auf die Farbe an'], correctIndex: 0, explanation: 'Ein Kilo bleibt ein Kilo – egal, woraus es besteht.' },
  { id: 'flaggen-1', category: 'flaggen', difficulty: 'leicht', prompt: 'Welche Farben hat die deutsche Flagge?', answers: ['Schwarz-Rot-Gold', 'Blau-Weiß-Rot', 'Grün-Weiß-Rot', 'Rot-Weiß'], correctIndex: 0, explanation: 'Die deutsche Flagge ist schwarz, rot und gold.' },
  { id: 'flaggen-2', category: 'flaggen', difficulty: 'mittel', prompt: 'Welche Flagge hat ein rotes Ahornblatt?', answers: ['Kanada', 'Japan', 'Schweiz', 'Italien'], correctIndex: 0, explanation: 'Das Ahornblatt ist das bekannte Symbol auf der kanadischen Flagge.' }
];
