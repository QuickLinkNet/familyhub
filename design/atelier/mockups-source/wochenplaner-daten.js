// Wochenplaner – Magnete und Demo-Woche (nur Referenz, nicht 1:1 Code).
// Gruppen wie am echten Planer, Katalog mit eigenen Texten und Emoji. Format: Bild|Text
const GROUPS = [
  { k: 'termine', t: 'Termine', i: '🩺', acc: 'sage' }, { k: 'sport', t: 'Sport', i: '⚽', acc: 'teal' },
  { k: 'freizeit', t: 'Freizeit', i: '🎨', acc: 'moss' }, { k: 'familie', t: 'Familie', i: '👵', acc: 'plum' },
  { k: 'aufgaben', t: 'Aufgaben', i: '🧹', acc: 'clay' }, { k: 'feste', t: 'Feste', i: '🎂', acc: 'butter' },
  { k: 'besonders', t: 'Besondere Tage', i: '⭐', acc: 'rose' }, { k: 'alltag', t: 'Wer ist wo?', i: '💼', acc: 'navy' },
];
const RAW = {
  termine: '🩺|Arzt;🦷|Zahnarzt;💇|Friseur;🗣️|Logopädie;🧩|Ergotherapie;🤸|Physiotherapie;💬|Therapie;🎸|Musik\u00adunterricht;✏️|Nachhilfe;🍼|Babysitter;📅|Termin',
  sport: '👟|Sport;⚽|Fußball;🏀|Basketball;🎾|Tennis;🏊|Schwimmkurs;🤸|Turnen;💃|Tanzen;🩰|Ballett;🐴|Reiten;🚲|Fahrrad fahren;🛼|Inliner fahren;⛸️|Schlittschuh laufen;🛹|Skateboard;🎽|Training;🧗|Klettern',
  freizeit: '🛝|Spielplatz;🎨|Malen;✂️|Basteln;🏊|Schwimmen;🦁|Zoo;🧁|Backen;🍦|Eis essen;📚|Bücherei;🍿|Filmabend;🎲|Spieleabend;🎬|Kino;🌳|Park;🥾|Wandern;🚶|Spaziergang;🌲|Wald;🚴|Fahrradtour;🎒|Ausflug;🧺|Picknick;⛺|Zelten;🍖|Grillen;🪁|Drachen steigen;🐐|Streichelzoo;🎢|Freizeitpark;🎪|Zirkus;🎭|Theater;🏛️|Museum;🐠|Aquarium;🎳|Bowling;⛳|Minigolf;📸|Stadt anschauen;🛍️|Shoppen;🍝|Restaurant;🍕|Essen bestellen;👩‍🍳|Kochen;📖|Vorlesen;🃏|Karten spielen;🎮|Konsole;📺|Medienzeit;🧚|Verkleiden;🟣|Kneten;🎶|Musik machen;🎤|Singen;🤳|Telefonieren;🛏️|Übernachten;🧑‍🤝‍🧑|Freunde treffen;🎉|Fest;🏰|Indoorspielplatz;🚌|Schulausflug;⛪|Kirche;🕌|Moschee;🪂|Freizeit;❓|Überraschung',
  familie: '👵|Oma und Opa;🫂|Onkel und Tante;👧|Cousins;👨‍👩‍👧‍👦|Familienzeit;🥳|Familienfest;🏡|Familie treffen;💜|Mamatag;💙|Papatag',
  aufgaben: '🧹|Haushalt helfen;🧸|Aufräumen;🗑️|Müll rausbringen;🛒|Einkaufen;🐕|Gassi gehen;🛁|Baden;💶|Taschengeld;🚗|Autofahrt;🚆|Zugfahrt;🚌|Busfahrt',
  feste: '🎂|Geburtstag;🎈|Geburtstagsparty;🐣|Ostern;🎃|Halloween;🏮|Martinstag;🧦|Nikolaus;🎄|Weihnachten;🎆|Silvester;💐|Muttertag;👔|Vatertag',
  besonders: '🎉|Wochenende;🕯️|Adventssonntag;👋|Besuch;🎒|Erster Schultag;🏁|Letzter Schultag',
  alltag: '💼|Arbeit;🏠|Homeoffice;🏫|Schule;🧸|Kita;😴|Mittagsschlaf;✏️|Hausaufgaben;🏖️|Urlaub;🎄|Ferien;🤒|Krank',
};
const CARDS = GROUPS.flatMap(g => RAW[g.k].split(';').map(s => { const [i, t] = s.split('|'); return { g: g.k, acc: g.acc, i, t }; }));
const byT = t => CARDS.find(c => c.t === t);

const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], TODAY = 4;
const WEATHER = [['🌧️', 6], ['🌧️', 5], ['☁️', 4], ['⛅', 4], ['⛅', 3], ['❄️', 0], ['☀️', 1]];
// Von selbst da: Ferien, Feiertage, Geburtstage. [Tag, Länge, Bild, Text, Farbe]
const RIBBONS = [[0, 1, '🎂', 'Opa wird 70', 'butter'], [4, 1, '🏁', 'Letzter Schultag', 'rose'], [5, 2, '🎄', 'Ferien', 'moss'], [6, 1, '🕯️', '4. Advent', 'rose']];
// Wer ist wo? Ein Tipp setzt den Magneten, der nächste nimmt ihn ab. Schule kommt aus dem Stundenplan.
const WHERE = {
  Jonas: ['💼 Arbeit', '💼 Arbeit', '🏠 Zuhause', '💼 Arbeit', '💼 Arbeit', '', ''],
  Miriam: ['💼 Arbeit', '💼 Arbeit', '', '💼 Arbeit', '', '💼 Arbeit', ''],
  Paul: ['🏫 bis 13:00', '🏫 bis 13:00', '🏫 bis 12:10', '🏫 bis 13:00', '🏫 bis 11:20', '', ''],
  Lina: ['🏫 bis 14:30', '🏫 bis 14:30', '🏫 bis 13:00', '🏫 bis 14:30', '🏫 bis 11:20', '', ''],
  Ida: ['🧸 Kita', '🧸 Kita', '🧸 Kita', '🧸 Kita', '🧸 Kita', '', ''],
};
const PARTS = [['Vormittag', '🌅'], ['Nachmittag', '☀️'], ['Abend', '🌙']];
// Tag → Tagesabschnitt → [Magnet, Wer, Uhrzeit, jede Woche, Überraschung]
const PLAN = [
  [[], [['Fußball', ['Paul'], '16:00', 1]], [['Vorlesen', ['Ida']]]],
  [[['Zahnarzt', ['Lina'], '8:30']], [['Logopädie', ['Ida'], '15:00', 1], ['Spielplatz', ['Paul', 'Ida']]], []],
  [[], [['Schwimmkurs', ['Paul', 'Lina'], '15:30', 1]], [['Babysitter', ['Jonas', 'Miriam'], '19:00'], ['Müll rausbringen', ['Paul']]]],
  [[], [['Musik\u00adunterricht', ['Lina'], '14:30', 1], ['Basteln', ['Ida']]], [['Backen', null]]],
  [[], [['Oma und Opa', null, '15:30']], [['Filmabend', null, '19:00', 1]]],
  [[['Bücherei', ['Lina', 'Ida']]], [], [['Zirkus', null, '18:00', 0, 1]]],
  [[['Spaziergang', null]], [['Besuch', null, '15:00']], [['Spieleabend', null, '', 1]]],
];
