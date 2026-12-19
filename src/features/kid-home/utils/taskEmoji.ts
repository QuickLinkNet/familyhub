/** Ein Bild neben jedem Wort: Aufgaben haben kein eigenes Symbol, also raten wir aus dem Titel. */
const rules: [RegExp, string][] = [
  [/schule|unterricht|kita/i, '🏫'],
  [/geburtstag/i, '🎂'],
  [/essen|frühstück/i, '🍝'],
  [/arzt|praxis|zahnarzt/i, '🩺'],
  [/zähne|zahn/i, '🪥'],
  [/bett/i, '🛏️'],
  [/ranzen|schulsachen|tasche/i, '🎒'],
  [/zimmer|aufräum|spielzeug/i, '🧸'],
  [/papier|zeitung/i, '🗞️'],
  [/müll|abfall|tonne/i, '🗑️'],
  [/hamster|katze|hund|tier|füttern|fisch/i, '🐹'],
  [/blume|gieß|pflanze/i, '🪴'],
  [/lesen|buch/i, '📖'],
  [/hausaufgab|mathe|schreib|üben|lernen/i, '✏️'],
  [/kleidung|anzieh|wäsche|socken/i, '👕'],
  [/tisch|geschirr|spül|küche/i, '🍽️'],
  [/dusch|bad|wasch/i, '🛁'],
  [/flöte|klavier|gitarre|musik|instrument/i, '🎵'],
  [/sport|fußball|training|turn/i, '⚽'],
  [/saug|putz|wisch/i, '🧹'],
];

export const taskEmoji = (title: string, fallback = '⭐') => rules.find(([pattern]) => pattern.test(title))?.[1] ?? fallback;
