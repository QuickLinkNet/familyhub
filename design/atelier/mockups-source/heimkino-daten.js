// Heimkino – Demo-Daten und Rangfolge (nur Referenz, nicht 1:1 Code). Alle Titel und Anbieter sind erfunden.
// j / m = Dringlichkeit 1 bis 5 von Jonas und Miriam, von = wer eingetragen hat, min = Laufzeit
const STUFEN = ['', 'Irgendwann', 'Mal sehen', 'Gern', 'Bald', 'Brennt!'];
const TITEL = {
  leucht: { t: 'Leuchtfeuer Neun', art: 'Film', genre: 'Mystery-Thriller', jahr: 2026, min: 118, j: 5, m: 5, von: 'Miriam', wo: 'Kinoflix', neu: 1, txt: 'Auf einer Hallig erlischt jede Nacht um 3:09 Uhr der Leuchtturm. Die neue Wärterin zählt die Schiffe. Es fehlt immer eins.' },
  zug: { t: 'Nachtzug 704', art: 'Film', genre: 'Thriller', jahr: 2026, min: 124, j: 5, m: 4, von: 'Jonas', wo: 'Streamo' },
  omas: { t: 'Drei Omas & ein Tresor', art: 'Film', genre: 'Komödie', jahr: 2025, min: 102, j: 4, m: 5, von: 'Miriam', wo: 'Kinoflix' },
  zimt: { t: 'Operation Zimtschnecke', art: 'Film', genre: 'Agentenkomödie', jahr: 2025, min: 97, j: 4, m: 4, von: 'Jonas', wo: 'Popcorn+' },
  mond: { t: 'Kupfermond', art: 'Film', genre: 'Sci-Fi-Western', jahr: 2025, min: 141, j: 5, m: 3, von: 'Jonas', wo: 'Streamo' },
  wal: { t: 'Der Gesang des Wals', art: 'Film', genre: 'Abenteuer', jahr: 2024, min: 109, j: 3, m: 5, von: 'Miriam', wo: 'Kinoflix' },
  applaus: { t: 'Nach dem Applaus', art: 'Film', genre: 'Psychothriller', jahr: 2026, min: 121, j: 3, m: 4, von: 'Miriam', wo: 'Leihen' },
  wolf: { t: 'Wolfswinter', art: 'Film', genre: 'Nordic Noir', jahr: 2025, min: 131, j: 4, m: 3, von: 'Jonas', wo: 'Streamo' },
  porto: { t: 'Sommer in Portofelice', art: 'Film', genre: 'Romanze', jahr: 2024, min: 99, j: 2, m: 5, von: 'Miriam', wo: 'Popcorn+' },
  karu: { t: 'Karussell um Mitternacht', art: 'Film', genre: 'Fantasy', jahr: 2025, min: 112, j: 3, m: 3, von: 'Miriam', wo: 'Kinoflix' },
  glut: { t: 'Glutnacht', art: 'Film', genre: 'Action', jahr: 2026, min: 116, j: 5, m: 1, von: 'Jonas', wo: 'Leihen' },
  tuer: { t: 'Tür 13', art: 'Film', genre: 'Horror', jahr: 2025, min: 94, j: 4, m: 1, von: 'Jonas', wo: 'Streamo' },
  farbe: { t: 'Das Blau fehlt', art: 'Film', genre: 'Drama', jahr: 2024, min: 107, j: 1, m: 4, von: 'Miriam', wo: 'Mediathek' },
  faehre: { t: 'Die Mondfähre', art: 'Film', genre: 'Science-Fiction', jahr: 2025, min: 128, wo: 'Kinoflix', txt: 'Einmal im Jahr legt am Kai eine Fähre ab, die nicht im Fahrplan steht. Ziel: das Mare Tranquillitatis.' },
  nebel: { t: 'Nebelküste', art: 'Serie', genre: 'Krimi', st: 3, lauf: { s: 2, f: 5, von: 8, name: 'Ebbe' }, min: 52, j: 5, m: 5, von: 'Miriam', wo: 'Mediathek' },
  spaeti: { t: 'Späti', art: 'Serie', genre: 'Comedy', st: 4, lauf: { s: 1, f: 9, von: 10, name: 'Pfandflaschen' }, min: 26, j: 4, m: 4, von: 'Jonas', wo: 'Popcorn+' },
  tief: { t: 'Tiefenrausch', art: 'Serie', genre: 'Abenteuer', st: 1, min: 48, j: 5, m: 4, von: 'Jonas', wo: 'Streamo' },
  raben: { t: 'Zwölf Raben', art: 'Serie', genre: 'Mystery', st: 2, min: 55, j: 4, m: 5, von: 'Miriam', wo: 'Kinoflix' },
  salz: { t: 'Salz & Asche', art: 'Serie', genre: 'Fantasy', st: 5, min: 58, j: 5, m: 3, von: 'Jonas', wo: 'Streamo' },
  kanz: { t: 'Kanzlei Krause', art: 'Serie', genre: 'Dramedy', st: 6, min: 44, j: 3, m: 5, von: 'Miriam', wo: 'Mediathek' },
  polaris: { t: 'Station Polaris', art: 'Serie', genre: 'Science-Fiction', st: 2, min: 50, j: 5, m: 2, von: 'Jonas', wo: 'Kinoflix' },
  proto: { t: 'Das Protokoll', art: 'Serie', genre: 'Politthriller', st: 1, min: 46, j: 3, m: 4, von: 'Miriam', wo: 'Mediathek' },
  back: { t: 'Backstube Nord', art: 'Serie', genre: 'Backshow', st: 9, min: 60, j: 1, m: 5, von: 'Miriam', wo: 'Mediathek' },
  insel: { t: 'Die letzte Insel', art: 'Serie', genre: 'Drama', st: 1, min: 51, j: 2, m: 3, von: 'Jonas', wo: 'Popcorn+' }
};
// Eigene Reihenfolge: erst nach Flammen, innerhalb einer Stufe selbst gezogen.
const FOLGE = {
  Film: { Jonas: ['leucht', 'zug', 'mond', 'glut', 'zimt', 'omas', 'wolf', 'tuer', 'applaus', 'wal', 'karu', 'porto', 'farbe'], Miriam: ['leucht', 'omas', 'porto', 'wal', 'zug', 'farbe', 'applaus', 'zimt', 'karu', 'mond', 'wolf', 'glut', 'tuer'] },
  Serie: { Jonas: ['tief', 'salz', 'polaris', 'raben', 'kanz', 'proto', 'insel', 'back'], Miriam: ['raben', 'kanz', 'back', 'tief', 'proto', 'salz', 'insel', 'polaris'] }
};
const lust = (id, who) => TITEL[id][who === 'Jonas' ? 'j' : 'm'], summe = id => TITEL[id].j + TITEL[id].m;
const platz = (id, who) => FOLGE[TITEL[id].art][who].indexOf(id) + 1;
// Gemeinsame Liste: 1. Summe der Flammen, 2. der höhere Mindestwert (beide wollen), 3. die besseren Plätze.
const zusammen = art => [...FOLGE[art].Jonas].sort((a, b) => summe(b) - summe(a)
  || Math.min(TITEL[b].j, TITEL[b].m) - Math.min(TITEL[a].j, TITEL[a].m)
  || platz(a, 'Jonas') + platz(a, 'Miriam') - platz(b, 'Jonas') - platz(b, 'Miriam'));
const dauer = m => m < 60 ? `${m} Min.` : `${Math.floor(m / 60)} Std.${m % 60 ? ` ${m % 60}` : ''}`;
const info = d => d.art === 'Film' ? `${d.genre} · ${dauer(d.min)}` : `${d.genre} · ${d.st} ${d.st === 1 ? 'Staffel' : 'Staffeln'}`;
