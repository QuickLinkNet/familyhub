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
  | 'flaggen'
  | 'quatsch'
  | 'unterwegs'
  | 'musik'
  | 'meer'
  | 'detektive'
  | 'familie'
  | 'feuerwehr'
  | 'magie';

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
  { id: 'flaggen', icon: '🚩', label: 'Flaggen' },
  { id: 'quatsch', icon: '🤪', label: 'Quatsch & Lachen' },
  { id: 'unterwegs', icon: '🗺️', label: 'Unterwegs' },
  { id: 'musik', icon: '🎵', label: 'Musik' },
  { id: 'meer', icon: '🌊', label: 'Meer & Strand' },
  { id: 'detektive', icon: '🕵️', label: 'Detektiv' },
  { id: 'familie', icon: '🫶', label: 'Familienrunde' },
  { id: 'feuerwehr', icon: '🚒', label: 'Helfer & Fahrzeuge' },
  { id: 'magie', icon: '✨', label: 'Märchen & Magie' }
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
  { id: 'flaggen-2', category: 'flaggen', difficulty: 'mittel', prompt: 'Welche Flagge hat ein rotes Ahornblatt?', answers: ['Kanada', 'Japan', 'Schweiz', 'Italien'], correctIndex: 0, explanation: 'Das Ahornblatt ist das bekannte Symbol auf der kanadischen Flagge.' },
  { id: 'tiere-3', category: 'tiere', difficulty: 'leicht', prompt: 'Welches Tier gibt uns Wolle?', answers: ['Pferd', 'Schaf', 'Ente', 'Frosch'], correctIndex: 1, explanation: 'Schafe haben ein wolliges Fell, das geschoren werden kann.' },
  { id: 'tiere-4', category: 'tiere', difficulty: 'leicht', prompt: 'Welches Tier macht „Miau“?', answers: ['Hund', 'Kuh', 'Katze', 'Pferd'], correctIndex: 2, explanation: 'Das typische Geräusch einer Katze ist Miau.' },
  { id: 'tiere-5', category: 'tiere', difficulty: 'mittel', prompt: 'Warum besuchen Bienen Blumen?', answers: ['Sie sammeln Nektar und Pollen', 'Sie suchen dort Schuhe', 'Sie wollen sich verstecken', 'Sie bauen dort Schneemänner'], correctIndex: 0, explanation: 'Bienen sammeln Nektar und Pollen als Nahrung.' },
  { id: 'tiere-6', category: 'tiere', difficulty: 'schwer', prompt: 'Was bedeutet nachtaktiv?', answers: ['Nur im Winter wach', 'Vor allem nachts aktiv', 'Kann nicht schlafen', 'Lebt nur im Wasser'], correctIndex: 1, explanation: 'Nachtaktive Tiere sind vor allem in der Nacht unterwegs.' },
  { id: 'rechnen-3', category: 'rechnen', difficulty: 'leicht', prompt: 'Was ist 5 + 2?', answers: ['6', '7', '8', '9'], correctIndex: 1, explanation: 'Fünf plus zwei ergibt sieben.' },
  { id: 'rechnen-4', category: 'rechnen', difficulty: 'leicht', prompt: 'Wie viele Finger haben zwei Hände zusammen?', answers: ['5', '8', '10', '12'], correctIndex: 2, explanation: 'Eine Hand hat fünf Finger, zwei Hände haben zehn.' },
  { id: 'rechnen-5', category: 'rechnen', difficulty: 'mittel', prompt: 'Welche Zahl kommt als Nächstes: 2, 4, 6, ...?', answers: ['7', '8', '9', '10'], correctIndex: 1, explanation: 'Die Zahlen steigen immer um zwei.' },
  { id: 'rechnen-6', category: 'rechnen', difficulty: 'knifflig', prompt: 'Was ist 7 × 8?', answers: ['48', '54', '56', '64'], correctIndex: 2, explanation: 'Sieben mal acht ergibt sechsundfünfzig.' },
  { id: 'welt-3', category: 'welt', difficulty: 'leicht', prompt: 'Auf welchem Kontinent liegt Deutschland?', answers: ['Europa', 'Afrika', 'Asien', 'Australien'], correctIndex: 0, explanation: 'Deutschland liegt in Europa.' },
  { id: 'welt-4', category: 'welt', difficulty: 'leicht', prompt: 'Welche Stadt ist die Hauptstadt von Italien?', answers: ['Rom', 'Paris', 'Wien', 'Lissabon'], correctIndex: 0, explanation: 'Die Hauptstadt Italiens heißt Rom.' },
  { id: 'welt-5', category: 'welt', difficulty: 'mittel', prompt: 'Wie heißt der höchste Berg der Erde?', answers: ['Zugspitze', 'Mount Everest', 'Feldberg', 'Olymp'], correctIndex: 1, explanation: 'Der Mount Everest ist der höchste Berg über dem Meeresspiegel.' },
  { id: 'welt-6', category: 'welt', difficulty: 'schwer', prompt: 'Wie viele Länder grenzen an Deutschland?', answers: ['6', '7', '8', '9'], correctIndex: 2, explanation: 'Deutschland hat neun Nachbarländer.' },
  { id: 'natur-3', category: 'natur', difficulty: 'leicht', prompt: 'Welche Farbe haben Blätter meistens im Sommer?', answers: ['Grün', 'Pink', 'Schwarz', 'Silber'], correctIndex: 0, explanation: 'Das Blattgrün lässt viele Blätter grün aussehen.' },
  { id: 'natur-4', category: 'natur', difficulty: 'leicht', prompt: 'Was fällt aus Wolken?', answers: ['Regen', 'Sandburgen', 'Käse', 'Tinte'], correctIndex: 0, explanation: 'Aus Wolken kann zum Beispiel Regen fallen.' },
  { id: 'natur-5', category: 'natur', difficulty: 'mittel', prompt: 'Welches Organ pumpt Blut durch den Körper?', answers: ['Lunge', 'Herz', 'Magen', 'Ohr'], correctIndex: 1, explanation: 'Das Herz pumpt Blut durch den Körper.' },
  { id: 'natur-6', category: 'natur', difficulty: 'knifflig', prompt: 'Wie nennt man Wasser, das als Gas in der Luft ist?', answers: ['Wasserdampf', 'Eisstaub', 'Nebelstein', 'Regensand'], correctIndex: 0, explanation: 'Wasser in gasförmigem Zustand heißt Wasserdampf.' },
  { id: 'sprache-3', category: 'sprache', difficulty: 'leicht', prompt: 'Was ist das Gegenteil von „heiß“?', answers: ['Scharf', 'Kalt', 'Laut', 'Hell'], correctIndex: 1, explanation: 'Das Gegenteil von heiß ist kalt.' },
  { id: 'sprache-4', category: 'sprache', difficulty: 'leicht', prompt: 'Welches Wort ist ein Tier?', answers: ['Tisch', 'Blume', 'Fuchs', 'Löffel'], correctIndex: 2, explanation: 'Ein Fuchs ist ein Tier.' },
  { id: 'sprache-5', category: 'sprache', difficulty: 'mittel', prompt: 'Wie viele Silben hat „Banane“?', answers: ['1', '2', '3', '4'], correctIndex: 2, explanation: 'Ba-na-ne hat drei Silben.' },
  { id: 'sprache-6', category: 'sprache', difficulty: 'knifflig', prompt: 'Welches Wort ist ein zusammengesetztes Wort?', answers: ['Sonne', 'Hausaufgabe', 'Laufen', 'Blau'], correctIndex: 1, explanation: 'Hausaufgabe besteht aus Haus und Aufgabe.' },
  { id: 'alltag-3', category: 'alltag', difficulty: 'leicht', prompt: 'Was zieht man an die Füße?', answers: ['Mütze', 'Schuhe', 'Handschuhe', 'Schal'], correctIndex: 1, explanation: 'Schuhe trägt man an den Füßen.' },
  { id: 'alltag-4', category: 'alltag', difficulty: 'leicht', prompt: 'Wie viele Monate hat ein Jahr?', answers: ['10', '11', '12', '13'], correctIndex: 2, explanation: 'Ein Jahr hat zwölf Monate.' },
  { id: 'alltag-5', category: 'alltag', difficulty: 'mittel', prompt: 'Was zeigt eine Uhr an?', answers: ['Die Uhrzeit', 'Die Temperatur im Meer', 'Die Schuhgröße', 'Den Kontostand'], correctIndex: 0, explanation: 'Eine Uhr zeigt die Uhrzeit an.' },
  { id: 'alltag-6', category: 'alltag', difficulty: 'schwer', prompt: 'Wie viele Minuten hat eine Stunde?', answers: ['30', '45', '60', '100'], correctIndex: 2, explanation: 'Eine Stunde hat sechzig Minuten.' },
  { id: 'weltall-3', category: 'weltall', difficulty: 'leicht', prompt: 'Auf welchem Planeten leben wir?', answers: ['Mars', 'Erde', 'Jupiter', 'Venus'], correctIndex: 1, explanation: 'Wir leben auf dem Planeten Erde.' },
  { id: 'weltall-4', category: 'weltall', difficulty: 'leicht', prompt: 'Was leuchtet nachts oft am Himmel?', answers: ['Der Mond', 'Ein Bus', 'Ein Baum', 'Ein Schuh'], correctIndex: 0, explanation: 'Der Mond ist nachts häufig am Himmel zu sehen.' },
  { id: 'weltall-5', category: 'weltall', difficulty: 'mittel', prompt: 'Wie heißt der rote Planet?', answers: ['Mars', 'Saturn', 'Neptun', 'Merkur'], correctIndex: 0, explanation: 'Mars wird wegen seiner rötlichen Oberfläche roter Planet genannt.' },
  { id: 'weltall-6', category: 'weltall', difficulty: 'knifflig', prompt: 'Was hält die Menschen auf der Erde am Boden?', answers: ['Schwerkraft', 'Mondmusik', 'Sonnencreme', 'Wind'], correctIndex: 0, explanation: 'Die Schwerkraft zieht Dinge zur Erde.' },
  { id: 'dinos-3', category: 'dinos', difficulty: 'leicht', prompt: 'Welcher Dino hatte drei Hörner?', answers: ['Triceratops', 'T-Rex', 'Velociraptor', 'Diplodocus'], correctIndex: 0, explanation: 'Der Triceratops ist für seine drei Hörner bekannt.' },
  { id: 'dinos-4', category: 'dinos', difficulty: 'mittel', prompt: 'Was bedeutet Dinosaurier ungefähr?', answers: ['Schreckliche Echse', 'Schneller Vogel', 'Riesige Blume', 'Alter Fisch'], correctIndex: 0, explanation: 'Dinosaurier bedeutet ungefähr schreckliche Echse.' },
  { id: 'dinos-5', category: 'dinos', difficulty: 'knifflig', prompt: 'Was wissen Forschende oft aus Dino-Fußspuren?', answers: ['Wie sie gelaufen sein könnten', 'Welche Musik sie mochten', 'Ihre Lieblingsfarbe', 'Ob sie kitzlig waren'], correctIndex: 0, explanation: 'Fußspuren können Hinweise auf Gang und Geschwindigkeit geben.' },
  { id: 'technik-3', category: 'technik', difficulty: 'leicht', prompt: 'Womit kann man telefonieren?', answers: ['Telefon', 'Kissen', 'Teller', 'Besen'], correctIndex: 0, explanation: 'Mit einem Telefon kann man telefonieren.' },
  { id: 'technik-4', category: 'technik', difficulty: 'leicht', prompt: 'Was braucht ein Fernseher zum Zeigen von Bildern?', answers: ['Strom', 'Sand', 'Seife', 'Schnee'], correctIndex: 0, explanation: 'Ein Fernseher braucht elektrische Energie.' },
  { id: 'technik-5', category: 'technik', difficulty: 'mittel', prompt: 'Was speichert ein Akku?', answers: ['Elektrische Energie', 'Wolken', 'Wasserfarben', 'Geräusche'], correctIndex: 0, explanation: 'Ein Akku speichert elektrische Energie.' },
  { id: 'technik-6', category: 'technik', difficulty: 'schwer', prompt: 'Wofür steht die Abkürzung GPS?', answers: ['Global Positioning System', 'Gute Pausen-Stimmung', 'Große Planeten-Sammlung', 'Geheime Pinguin-Sprache'], correctIndex: 0, explanation: 'GPS ist ein weltweites System zur Positionsbestimmung.' },
  { id: 'essen-3', category: 'essen', difficulty: 'leicht', prompt: 'Welche Frucht ist meistens gelb und krumm?', answers: ['Banane', 'Kirsche', 'Pflaume', 'Erdbeere'], correctIndex: 0, explanation: 'Die Banane ist meistens gelb und krumm.' },
  { id: 'essen-4', category: 'essen', difficulty: 'leicht', prompt: 'Was streicht man oft aufs Brot?', answers: ['Butter', 'Kreide', 'Kleber', 'Zahnpasta'], correctIndex: 0, explanation: 'Butter ist ein typischer Brotaufstrich.' },
  { id: 'essen-5', category: 'essen', difficulty: 'mittel', prompt: 'Welches Gewürz ist oft grün und riecht frisch?', answers: ['Petersilie', 'Zimt', 'Kakao', 'Salz'], correctIndex: 0, explanation: 'Petersilie ist ein grünes Küchenkraut.' },
  { id: 'essen-6', category: 'essen', difficulty: 'knifflig', prompt: 'Was bedeutet „al dente“ bei Nudeln?', answers: ['Noch bissfest', 'Sehr süß', 'Eiskalt', 'Ohne Salz'], correctIndex: 0, explanation: 'Al dente bedeutet, dass Nudeln noch bissfest sind.' },
  { id: 'geschichte-3', category: 'geschichte', difficulty: 'leicht', prompt: 'Wer trug in Geschichten oft eine Krone?', answers: ['Ein König oder eine Königin', 'Ein Bäcker', 'Ein Briefträger', 'Ein Seemann'], correctIndex: 0, explanation: 'Eine Krone ist ein Zeichen für Könige und Königinnen.' },
  { id: 'geschichte-4', category: 'geschichte', difficulty: 'mittel', prompt: 'Womit schrieben Menschen früher auf Papyrus?', answers: ['Mit Tinte', 'Mit Ketchup', 'Mit Zahnpasta', 'Mit Eis'], correctIndex: 0, explanation: 'Auf Papyrus wurde unter anderem mit Tinte geschrieben.' },
  { id: 'geschichte-5', category: 'geschichte', difficulty: 'schwer', prompt: 'Wie heißt die Epoche der Ritter und Burgen?', answers: ['Mittelalter', 'Zukunft', 'Steinzeit', 'Eiszeit'], correctIndex: 0, explanation: 'Ritter und Burgen verbindet man besonders mit dem Mittelalter.' },
  { id: 'kunst-3', category: 'kunst', difficulty: 'leicht', prompt: 'Welche Farbe hat eine Zitrone meistens?', answers: ['Gelb', 'Lila', 'Türkis', 'Grau'], correctIndex: 0, explanation: 'Reife Zitronen sind meistens gelb.' },
  { id: 'kunst-4', category: 'kunst', difficulty: 'leicht', prompt: 'Womit malt man auf Papier?', answers: ['Buntstift', 'Gabel', 'Socken', 'Schlüssel'], correctIndex: 0, explanation: 'Mit Buntstiften kann man auf Papier malen.' },
  { id: 'kunst-5', category: 'kunst', difficulty: 'mittel', prompt: 'Welche Farbe entsteht aus Rot und Blau?', answers: ['Lila', 'Grün', 'Orange', 'Weiß'], correctIndex: 0, explanation: 'Rot und Blau ergeben beim Mischen Lila.' },
  { id: 'kunst-6', category: 'kunst', difficulty: 'knifflig', prompt: 'Wie nennt man ein Bild aus vielen kleinen Steinchen?', answers: ['Mosaik', 'Roman', 'Sonate', 'Skulptur'], correctIndex: 0, explanation: 'Ein Mosaik entsteht aus vielen kleinen Teilen, zum Beispiel Steinchen.' },
  { id: 'raetsel-3', category: 'raetsel', difficulty: 'leicht', prompt: 'Was hat vier Beine und kann nicht laufen?', answers: ['Ein Tisch', 'Ein Hund', 'Ein Pferd', 'Ein Käfer'], correctIndex: 0, explanation: 'Ein Tisch hat Beine, kann aber nicht laufen.' },
  { id: 'raetsel-4', category: 'raetsel', difficulty: 'leicht', prompt: 'Was wird größer, je mehr man davon wegnimmt?', answers: ['Ein Loch', 'Ein Ball', 'Ein Buch', 'Ein Kuchen'], correctIndex: 0, explanation: 'Wenn man etwas aus einem Loch wegnimmt, wird das Loch größer.' },
  { id: 'raetsel-5', category: 'raetsel', difficulty: 'mittel', prompt: 'Welche Zahl fehlt: 1, 3, 5, 7, ...?', answers: ['8', '9', '10', '12'], correctIndex: 1, explanation: 'Die ungeraden Zahlen steigen jeweils um zwei.' },
  { id: 'raetsel-6', category: 'raetsel', difficulty: 'schwer', prompt: 'Ein Hahn legt ein Ei auf ein Dach. Auf welche Seite rollt es?', answers: ['Nach links', 'Nach rechts', 'Gar nicht', 'Nach vorne'], correctIndex: 2, explanation: 'Ein Hahn kann keine Eier legen.' },
  { id: 'flaggen-3', category: 'flaggen', difficulty: 'leicht', prompt: 'Welche Flagge ist blau mit weißen Sternen?', answers: ['Europäische Union', 'Japan', 'Kanada', 'Ägypten'], correctIndex: 0, explanation: 'Die Flagge der Europäischen Union ist blau und trägt goldene Sterne.' },
  { id: 'flaggen-4', category: 'flaggen', difficulty: 'mittel', prompt: 'Welche Flagge ist rot-weiß gestreift und hat ein blaues Feld mit Sternen?', answers: ['USA', 'Norwegen', 'Griechenland', 'Indien'], correctIndex: 0, explanation: 'Die Flagge der USA hat Streifen und Sterne.' },
  { id: 'flaggen-5', category: 'flaggen', difficulty: 'knifflig', prompt: 'Welche Flagge zeigt ein rotes Kreuz auf weißem Grund?', answers: ['England', 'Brasilien', 'Mexiko', 'Schweden'], correctIndex: 0, explanation: 'Das Georgskreuz ist das bekannte rote Kreuz der englischen Flagge.' },
  { id: 'quatsch-1', category: 'quatsch', difficulty: 'leicht', prompt: 'Was trägt ein Clown oft auf der Nase?', answers: ['Eine rote Kugel', 'Eine Socke', 'Einen Löffel', 'Eine Banane'], correctIndex: 0, explanation: 'Eine rote Clownsnase gehört zum typischen Clownkostüm.' },
  { id: 'quatsch-2', category: 'quatsch', difficulty: 'leicht', prompt: 'Was hat vier Beine und einen Rücken, kann aber nicht sitzen?', answers: ['Ein Stuhl', 'Eine Katze', 'Ein Fahrrad', 'Ein Ball'], correctIndex: 0, explanation: 'Ein Stuhl hat Beine und eine Rückenlehne, kann aber nicht selbst sitzen.' },
  { id: 'quatsch-3', category: 'quatsch', difficulty: 'mittel', prompt: 'Was ist kein Gemüse?', answers: ['Karotte', 'Gurke', 'Schokolade', 'Paprika'], correctIndex: 2, explanation: 'Schokolade ist eine Süßigkeit.' },
  { id: 'quatsch-4', category: 'quatsch', difficulty: 'knifflig', prompt: 'Was ist bei einem Witz meistens die Pointe?', answers: ['Die überraschende Stelle am Ende', 'Der erste Buchstabe', 'Die lauteste Stimme', 'Das längste Wort'], correctIndex: 0, explanation: 'Die Pointe ist die überraschende oder lustige Stelle eines Witzes.' },
  { id: 'unterwegs-1', category: 'unterwegs', difficulty: 'leicht', prompt: 'Was bedeutet eine rote Ampel?', answers: ['Stopp', 'Schneller fahren', 'Rückwärts tanzen', 'Hupen'], correctIndex: 0, explanation: 'Bei Rot müssen Fahrzeuge anhalten.' },
  { id: 'unterwegs-2', category: 'unterwegs', difficulty: 'leicht', prompt: 'Womit schnallt man sich im Auto an?', answers: ['Sicherheitsgurt', 'Schal', 'Springseil', 'Gummiband'], correctIndex: 0, explanation: 'Der Sicherheitsgurt schützt bei einer Fahrt.' },
  { id: 'unterwegs-3', category: 'unterwegs', difficulty: 'mittel', prompt: 'Worauf fährt ein Zug?', answers: ['Schienen', 'Wolken', 'Bürgersteige', 'Wasserfälle'], correctIndex: 0, explanation: 'Züge fahren auf Schienen.' },
  { id: 'unterwegs-4', category: 'unterwegs', difficulty: 'knifflig', prompt: 'Was zeigt ein Kompass?', answers: ['Himmelsrichtungen', 'Die Uhrzeit', 'Die Temperatur', 'Die Schuhgröße'], correctIndex: 0, explanation: 'Ein Kompass hilft, Norden, Süden, Osten und Westen zu finden.' },
  { id: 'musik-1', category: 'musik', difficulty: 'leicht', prompt: 'Welches Instrument hat Saiten und wird oft gezupft?', answers: ['Gitarre', 'Trommel', 'Flöte', 'Triangel'], correctIndex: 0, explanation: 'Eine Gitarre hat Saiten, die man zupfen oder anschlagen kann.' },
  { id: 'musik-2', category: 'musik', difficulty: 'leicht', prompt: 'Was macht man zu Musik oft mit dem Körper?', answers: ['Tanzen', 'Schlafen im Schrank', 'Zähne zählen', 'Steine stapeln'], correctIndex: 0, explanation: 'Zu Musik kann man tanzen.' },
  { id: 'musik-3', category: 'musik', difficulty: 'mittel', prompt: 'Wie nennt man sehr leise Musik?', answers: ['Piano', 'Fortissimo', 'Turbo', 'Echo'], correctIndex: 0, explanation: 'Piano ist eine musikalische Bezeichnung für leise.' },
  { id: 'musik-4', category: 'musik', difficulty: 'schwer', prompt: 'Wie viele Saiten hat eine klassische Geige?', answers: ['3', '4', '5', '6'], correctIndex: 1, explanation: 'Eine klassische Geige hat vier Saiten.' },
  { id: 'meer-1', category: 'meer', difficulty: 'leicht', prompt: 'Welches Tier lebt im Meer?', answers: ['Delfin', 'Tiger', 'Kamel', 'Huhn'], correctIndex: 0, explanation: 'Delfine leben im Meer.' },
  { id: 'meer-2', category: 'meer', difficulty: 'leicht', prompt: 'Was findet man oft am Strand?', answers: ['Muscheln', 'Schneeketten', 'Dachziegel', 'Bürostühle'], correctIndex: 0, explanation: 'Am Strand kann man Muscheln finden.' },
  { id: 'meer-3', category: 'meer', difficulty: 'mittel', prompt: 'Was ist Koralle?', answers: ['Ein Meerestier mit Kalkskelett', 'Ein Berg aus Käse', 'Ein Wolkenstück', 'Eine Musiksorte'], correctIndex: 0, explanation: 'Korallen sind winzige Meerestiere, die Riffe bilden können.' },
  { id: 'meer-4', category: 'meer', difficulty: 'knifflig', prompt: 'Warum ist Meerwasser salzig?', answers: ['Weil darin viele gelöste Salze sind', 'Weil Fische es würzen', 'Weil die Sonne Zucker macht', 'Weil Sand schmilzt'], correctIndex: 0, explanation: 'In Meerwasser sind viele Mineralien und Salze gelöst.' },
  { id: 'detektive-1', category: 'detektive', difficulty: 'leicht', prompt: 'Womit schaut ein Detektiv nach Spuren?', answers: ['Mit einer Lupe', 'Mit einem Kochtopf', 'Mit einer Zahnbürste', 'Mit einem Kissen'], correctIndex: 0, explanation: 'Eine Lupe macht kleine Details größer.' },
  { id: 'detektive-2', category: 'detektive', difficulty: 'leicht', prompt: 'Was passt nicht in diese Reihe: Fußspur, Fingerabdruck, Schuhabdruck, Banane?', answers: ['Banane', 'Fußspur', 'Fingerabdruck', 'Schuhabdruck'], correctIndex: 0, explanation: 'Die Banane ist keine Spur.' },
  { id: 'detektive-3', category: 'detektive', difficulty: 'mittel', prompt: 'Was ist ein Alibi?', answers: ['Ein Nachweis, wo jemand war', 'Ein Geheimfach', 'Ein Detektivhut', 'Ein verschlossener Koffer'], correctIndex: 0, explanation: 'Ein Alibi soll zeigen, dass jemand zu einer bestimmten Zeit woanders war.' },
  { id: 'detektive-4', category: 'detektive', difficulty: 'schwer', prompt: 'Welche Spur ist besonders vergänglich?', answers: ['Fußabdruck im frischen Schnee', 'Fingerabdruck auf Glas', 'Foto auf Papier', 'Ein Schlüssel'], correctIndex: 0, explanation: 'Ein Fußabdruck im Schnee kann schnell schmelzen oder verwehen.' },
  { id: 'familie-1', category: 'familie', difficulty: 'leicht', prompt: 'Wie nennt man den Papa von Mama oder Papa?', answers: ['Opa', 'Bruder', 'Onkel', 'Cousin'], correctIndex: 0, explanation: 'Der Papa eines Elternteils ist der Opa.' },
  { id: 'familie-2', category: 'familie', difficulty: 'leicht', prompt: 'Was kann man gemeinsam am Tisch machen?', answers: ['Essen', 'Schlafen im Zelt', 'Schwimmen', 'Rad fahren'], correctIndex: 0, explanation: 'Am Tisch kann man gemeinsam essen.' },
  { id: 'familie-3', category: 'familie', difficulty: 'mittel', prompt: 'Wie nennt man die Tochter deiner Tante?', answers: ['Cousine', 'Oma', 'Nichte', 'Schwester'], correctIndex: 0, explanation: 'Die Tochter deiner Tante ist deine Cousine.' },
  { id: 'familie-4', category: 'familie', difficulty: 'knifflig', prompt: 'Was ist ein Stammbaum?', answers: ['Eine Übersicht über eine Familie', 'Ein Baum nur für Vögel', 'Eine Liste von Haustieren', 'Eine Landkarte'], correctIndex: 0, explanation: 'Ein Stammbaum zeigt, wie Familienmitglieder miteinander verbunden sind.' },
  { id: 'feuerwehr-1', category: 'feuerwehr', difficulty: 'leicht', prompt: 'Welche Farbe hat ein Feuerwehrauto meistens?', answers: ['Rot', 'Lila', 'Rosa', 'Türkis'], correctIndex: 0, explanation: 'Feuerwehrautos sind häufig rot.' },
  { id: 'feuerwehr-2', category: 'feuerwehr', difficulty: 'leicht', prompt: 'Was macht eine Sirene?', answers: ['Sie warnt und macht aufmerksam', 'Sie kocht Suppe', 'Sie misst Schuhe', 'Sie malt Bilder'], correctIndex: 0, explanation: 'Eine Sirene macht auf einen Einsatz aufmerksam.' },
  { id: 'feuerwehr-3', category: 'feuerwehr', difficulty: 'mittel', prompt: 'Welche Nummer ruft man in Deutschland für die Feuerwehr?', answers: ['112', '110', '116117', '9999'], correctIndex: 0, explanation: 'Die Feuerwehr und der Rettungsdienst sind unter 112 erreichbar.' },
  { id: 'feuerwehr-4', category: 'feuerwehr', difficulty: 'schwer', prompt: 'Was ist ein Rauchmelder?', answers: ['Ein Gerät, das Rauch erkennt', 'Ein kleiner Staubsauger', 'Ein Wasserkocher', 'Eine Taschenlampe'], correctIndex: 0, explanation: 'Ein Rauchmelder warnt, wenn er Rauch in der Luft erkennt.' },
  { id: 'magie-1', category: 'magie', difficulty: 'leicht', prompt: 'Womit fliegt eine Hexe in Märchen oft?', answers: ['Mit einem Besen', 'Mit einem Kühlschrank', 'Mit einem Regenschirm im Haus', 'Mit einem Löffel'], correctIndex: 0, explanation: 'Der fliegende Besen ist ein bekanntes Märchenbild.' },
  { id: 'magie-2', category: 'magie', difficulty: 'leicht', prompt: 'Was trägt ein Zauberer in Geschichten oft auf dem Kopf?', answers: ['Einen spitzen Hut', 'Einen Fahrradhelm', 'Eine Kochmütze', 'Eine Krone aus Nudeln'], correctIndex: 0, explanation: 'Ein spitzer Zauberhut gehört zum typischen Märchenbild.' },
  { id: 'magie-3', category: 'magie', difficulty: 'mittel', prompt: 'Welche Farbe entsteht aus Rot und Blau?', answers: ['Lila', 'Grün', 'Gelb', 'Weiß'], correctIndex: 0, explanation: 'Rot und Blau ergeben beim Mischen Lila.' },
  { id: 'magie-4', category: 'magie', difficulty: 'knifflig', prompt: 'Was ist ein Zaubertrick?', answers: ['Eine verblüffende Vorführung', 'Ein echter Drache', 'Ein besonders schneller Kuchen', 'Ein geheimes Verkehrsschild'], correctIndex: 0, explanation: 'Ein Zaubertrick lässt etwas verblüffend oder unmöglich erscheinen.' }
];
