// Kartenkasten – Katalog, Regeln und Demo-Zustand für kartenkasten*.html (nur Referenz, nicht 1:1 Code)
// Eigener Katalog (keine Vorlage kopiert). Karte = 'Bild|Text|Sterne-Vorschlag'. Bild = Emoji, aria-hidden; der Text trägt die Bedeutung. '|p' = vertraulich: nie auf dem Wandbildschirm.
// Gruppe → Akzent: 7 Gruppen, 6 Atelier-Akzente + 1 neuer (navy, braucht Token in src/theme/).
const GROUPS = [
  { k: 'morgen', t: 'Morgen', i: '🌅', acc: 'butter' },
  { k: 'abend', t: 'Abend', i: '🌙', acc: 'plum' },
  { k: 'haushalt', t: 'Haushalt', i: '🏠', acc: 'rose' },
  { k: 'schule', t: 'Schule & Lernen', i: '🎒', acc: 'clay' },
  { k: 'essen', t: 'Essen & Trinken', i: '🥕', acc: 'sage' },
  { k: 'pflege', t: 'Körperpflege', i: '🫧', acc: 'dove' },
  { k: 'benehmen', t: 'Benehmen', i: '💛', acc: 'navy', rule: true },
];
const RAW = {
  morgen: '⏰|Pünktlich aufstehen|1;👕|Selbst anziehen|1;🎒|Ranzen packen|1;👟|Sportsachen vorbereiten|1;🎻|Instrument üben|2;🥣|In Ruhe frühstücken|1;🧥|Jacke und Schuhe an|1;🪟|Vorhang aufziehen|1;🥪|Brotdose einpacken|1;💧|Trinkflasche füllen|1;🚌|Pünktlich losgehen|1;✨|Bett ordentlich machen|1',
  abend: '👚|Kleidung für morgen rauslegen|1;🌛|Schlafanzug anziehen|1;😴|Pünktlich ins Bett|1;📖|Im Bett lesen|1;🧸|Zimmer kurz aufräumen|1;🎒|Ranzen für morgen|1;📵|Bildschirm aus|2;💬|Vom Tag erzählen|1;💡|Licht aus|1;🌠|Nacht durchschlafen|1|p',
  haushalt: '🧸|Spielzeug aufräumen|1;🍽️|Tisch decken|1;🧽|Tisch abräumen|1;🫧|Spülmaschine einräumen|2;🍴|Spülmaschine ausräumen|2;🗑️|Müll rausbringen|2;♻️|Müll trennen|1;🐹|Haustier füttern|1;🪴|Pflanzen gießen|1;🧺|Wäsche aufhängen|2;🧦|Socken sortieren|1;👕|Wäsche zusammenlegen|2;🌀|Staubsaugen|3;🧹|Boden fegen|2;📬|Post holen|1;🛒|Einkauf auspacken|1;👞|Schuhe ordnen|1;🛌|Bett beziehen|3;🚰|Waschbecken putzen|2;🍂|Laub rechen|3;🐕|Mit dem Hund raus|3;🥾|Gummistiefel abspülen|1;🛁|Badezimmer putzen|3;🪣|Beim Putzen helfen|2;🪟|Zimmer lüften|1;🗄️|Kleidung aufräumen|1;🍳|Beim Kochen helfen|2;🍶|Geschirr spülen|2;🛍️|Beim Einkaufen helfen|2;🏡|Im Haushalt helfen|1;💡|Licht ausschalten|1;🫱|Bei der Wäsche helfen|2',
  schule: '✏️|Hausaufgaben machen|2;📚|Ein Buch lesen|2;🧠|Für den Test lernen|3;🥡|Brotdose ausräumen|1;🙋|Im Unterricht melden|1;🔤|Vokabeln üben|2;✖️|Einmaleins üben|2;🖍️|Mäppchen aufräumen|1;📄|Elternbrief abgeben|1;🗂️|Schreibtisch aufräumen|1;✍️|Schönschrift üben|2;🗣️|Laut vorlesen üben|2',
  essen: '🥦|Gemüse essen|1;🍎|Obst essen|1;💧|Viel Wasser trinken|1;🍽️|Teller leer essen|1;😋|Etwas Neues probieren|2;🪑|Sitzen bleiben beim Essen|1;🥛|Milch trinken|1;🍬|Süßes erst nach dem Essen|1;🍞|Frühstück selbst machen|2;🥗|Gesund essen|1;🍴|Ordentlich essen|1',
  pflege: '🪥|Zähne putzen morgens|1;🌜|Zähne putzen abends|1;🧼|Hände waschen|1;💇|Haare kämmen|1;🚿|Duschen|1;💦|Gesicht waschen|1;🧵|Zahnseide benutzen|1;💅|Nägel sauber machen|1;🧴|Eincremen|1;🚽|Spülen und Hände waschen|1;🧢|Mütze aufsetzen|1;🌞|Sonnencreme auftragen|1;🧻|Allein zur Toilette|1|p;🤧|Taschentuch benutzen|1;🚼|Töpfchen benutzen|1|p;🌧️|Bett bleibt trocken|1|p;💅|Nägel nicht kauen|1;👃|Nicht in der Nase bohren|1;🛀|Baden|1',
  benehmen: '🙏|Bitte und Danke sagen|1;🤝|Ehrlich sein|1;🕊️|Streit friedlich lösen|1;🫶|Nett zu Geschwistern|1;🤫|In Ruhe sprechen|1;👂|Zuhören|1;🍪|Teilen|1;💬|Sich entschuldigen|1;📵|Kein Handy beim Essen|1;👋|Freundlich grüßen|1;🚪|Anklopfen|1;⏳|Warten, bis ich dran bin|1;🤲|Von selbst helfen|1;❤️|Andere trösten|1;✋|Andere ausreden lassen|1;🗯️|Keine Schimpfwörter|1;🚦|Im Verkehr aufpassen|1;🎩|Höflich sein|1;🪑|Gerade sitzen|1;🛑|Nicht hauen|1;😶|Nicht mit vollem Mund sprechen|1;😌|Nicht jammern|1;💗|Gefühle zeigen|1;🎲|Nicht schummeln|1;👵|Auf Ältere hören|1;🤞|Versprechen halten|1;👨‍👩‍👧|Auf Mama und Papa hören|1;🧩|Nicht stören|1;🧱|Nicht mit Sachen werfen|1;🔉|Nicht schreien|1;🩹|Fehler zugeben|1',
};
const CARDS = GROUPS.flatMap(g => RAW[g.k].split(';').map((s, n) => { const [i, t, st, p] = s.split('|'); return { key: `${g.k}.${n}`, g: g.k, acc: g.acc, i, t, st: +st, priv: !!p }; }));
const gOf = k => GROUPS.find(g => g.k === k);
const byT = t => CARDS.find(c => c.t === t);
// Was Paul schon auf seiner Tafel hat (Aufgaben, Routinen-Schritte oder Regeln) → Häkchen-Abzeichen
const ON_BOARD = { Paul: ['Ranzen packen', 'Selbst anziehen', 'Haustier füttern', 'Müll trennen', 'Hausaufgaben machen', 'Ein Buch lesen', 'Zähne putzen abends', 'Duschen', 'Bitte und Danke sagen', 'Zuhören', 'Streit friedlich lösen', 'Kein Handy beim Essen'],
  Lina: ['Spülmaschine ausräumen', 'Instrument üben', 'Haare kämmen'], Ida: ['Tisch decken', 'Spielzeug aufräumen'] };
const EIGENE = [{ key: 'eigen.1', g: 'haushalt', acc: 'rose', i: '🐔', t: 'Hühner füttern', st: 2, own: 1 }, { key: 'eigen.2', g: 'schule', acc: 'clay', i: '♟️', t: 'Schach-AG nicht vergessen', st: 1, own: 1 }];

// Familienregeln (Benehmen): Karten ohne Abhaken. who: null = alle Kinder. Lob = Bonus-Stern mit Verweis auf die Regel.
const RULES = [
  { t: 'Bitte und Danke sagen', who: null, wk: { Paul: 3, Lina: 2, Ida: 4 } },
  { t: 'Streit friedlich lösen', who: null, wk: { Paul: 1, Lina: 1, Ida: 0 } },
  { t: 'Zuhören', who: null, wk: { Paul: 2, Lina: 3, Ida: 1 } },
  { t: 'Kein Handy beim Essen', who: null, wk: { Paul: 4, Lina: 2, Ida: 0 } },
  { t: 'Teilen', who: 'Ida', wk: { Ida: 2 } },
].map(r => ({ ...byT(r.t), ...r }));
const PRAISED = [['Paul', 'Bitte und Danke sagen', 'heute 14:05'], ['Ida', 'Teilen', 'heute 12:30'], ['Lina', 'Zuhören', 'gestern 19:10']];

// Bild-Auswahl: Bereiche des Pickers (eigene Karte, Aufgabe, Routinen-Schritt)
const PICK = {
  'Vorschläge': '🪴💧🌻🌱🚿🌷🪣🌵',
  'Zuhause': '🏠🧸🍽️🧽🫧🗑️♻️🧺🧦🌀🧹📬🛒🛌🚰💡🪟🔑',
  'Tiere': '🐹🐕🐈🐔🐟🐇🐢🐦🐴🐞',
  'Schule': '✏️📚🧠🎒🖍️📄✍️🔤✖️📐🎨🎻⚽🏊',
  'Essen': '🥦🍎💧🥛🍞🥗🍌🥕🧀🍓',
  'Ich': '🪥🧼💇🚿💦🧴🧢😴👕🌛😊🙏',
};
const RECENT = '🗑️🧸🪥📚🐹🎒🍎🧺';
// Bilder für die vorhandenen Aufgaben und Routinen-Schritte aus aufgaben.js (Vorschlag aus dem Katalog)
const PICS = {
  'Pfandflaschen wegbringen': '🍾', 'Geschenk für Omas Geburtstag besorgen': '🎁', 'Altpapier rausbringen': '📦', 'Geschirrspüler ausräumen': '🍴',
  'Winterreifen-Termin vereinbaren': '🚗', 'Blumen gießen': '🪴', 'Zimmer aufräumen': '🧸', 'Hamsterkäfig sauber machen': '🐹',
  'Ranzen ausräumen': '🎒', 'Brotdose in die Spüle': '🥡', 'Hausaufgaben': '✏️', '20 Minuten lesen': '📚', 'Jacke aufhängen': '🧥', 'Geige üben': '🎻',
  'Anziehen': '👕', 'Frühstücken': '🥣', 'Zähne putzen': '🪥', 'Ranzen packen': '🎒', 'Haare kämmen': '💇', 'Kita-Tasche': '👜',
  'Ranzen für morgen': '🎒', 'Duschen': '🚿', 'Lesen': '📖', 'Kleidung rauslegen': '👚', 'Schlafanzug': '🌛', 'Vorlesen': '📖',
};
// Demo-Auswahl für ?state=auswahl
const SEL = ['Tisch decken', 'Müll rausbringen', 'Pflanzen gießen'];
