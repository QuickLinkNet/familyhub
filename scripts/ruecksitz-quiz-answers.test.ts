import assert from 'node:assert/strict';
import test from 'node:test';
import { QUESTION_BANK } from '../src/features/games/data/ruecksitzQuiz.ts';

// Alles, was sich ausrechnen oder durchprobieren lässt, wird hier unabhängig von der hinterlegten Antwort nachgerechnet.
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const only = <T>(values: readonly T[]) => { assert.equal(values.length, 1, `nicht eindeutig: ${JSON.stringify(values)}`); return values[0]; };
const orders = <T>(items: readonly T[]): T[][] => items.length < 2 ? [[...items]] : items.flatMap((item, index) => orders(items.filter((_, other) => other !== index)).map(rest => [item, ...rest]));
const shift = (word: string, by: number) => [...word].map(letter => String.fromCharCode((letter.charCodeAt(0) - 65 + 26 + by) % 26 + 65)).join('');
const clock = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
const reversed = (word: string) => [...word.toLowerCase()].reverse().join('');
const both = (a: number, b: number) => only(range(1, 500).filter(value => value % a === 0 && value % b === 0).slice(0, 1));
const weekdays = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
/** Wer war es, wenn genau so viele Aussagen wahr sind? */
const culprit = (suspects: string[], truths: number, claims: Array<(who: string) => boolean>) => only(suspects.filter(who => claims.filter(claim => claim(who)).length === truths));
const dice = range(1, 6).flatMap(a => range(1, 6).map(b => [a, b]));
const pairs = (cards: string[]) => cards.flatMap((card, index) => cards.slice(index + 1).map(other => [card, other]));
const snail = (wall: number) => { let height = 0; for (let day = 1; ; day++) { height += 3; if (height >= wall) return day; height -= 2; } };
const rim = (size: number) => range(1, size).flatMap(x => range(1, size).filter(y => x === 1 || y === 1 || x === size || y === size)).length;
const twoFaces = range(0, 26).filter(cube => [cube % 3, Math.floor(cube / 3) % 3, Math.floor(cube / 9)].filter(axis => axis !== 1).length === 2).length;
const birthday = () => { let different = 1; for (let people = 1; ; people++) { different *= (366 - people) / 365; if (different < .5) return people; } };
const liars = ['A', 'B', 'C'].filter(liar => {
  const truth = (who: string) => who !== liar;
  return truth('A') === !truth('B') && truth('B') === !truth('C') && truth('C') === (truth('A') !== truth('B'));
});

const computed: Record<string, string | number> = {
  tierklinik: 2 * 2 + 4, klatschfolge: 2 * 2, biber: 3 - 1 + 2, 'apfel-teilung': 2 * 2 - 4, haende: 3 * 2 - 2 * 2, teetassen: 4 - 1, 'fische-im-bild': 3 + 2,
  'frosch-treppe': ['', 'ersten', 'zweiten', 'dritten', 'vierten', 'fünften'][3 + 2],
  'dose-wippe': 6 / 2, 'bus-halt': 8 - 3 + 4 - 1, 'haelfte-genug': 12 / 2 / 2, wuerfelpaket: 11 % 3, 'zwei-karten': 11 - 5, spieluhr: 2 * (1 + 2), 'zweimal-zehn': clock(7 * 60 + 20),
  kleefolgen: ['', '', '', '', '', '', 'sechs', '', 'acht'][2 + 3 * 2], 'beine-auf-dem-tisch': 8 + 6, 'zwei-comics': 2 * 5 - 2 * 4, 'pizza-vier-freunde': 8 / 4, 'muenze-in-der-hand': 1 + 1 - 1,
  'aufzug-fahrt': ['', 'ersten', 'zweiten', 'dritten'][4 - 3 + 1], 'uebermorgen-samstag': weekdays[weekdays.indexOf('Samstag') - 3],
  'zweite-kiste': only(orders(['Rot', 'Blau', 'Gelb']).filter(row => row[0] === 'Gelb' && row[2] !== 'Blau' && row[0] !== 'Rot'))[1],
  entenneu: only(range(0, 4).filter(goats => goats * 4 + (4 - goats) * 2 === 12)), sandspur: 6 - 1, 'stifte-suchen': 2 + 1,
  namenfolge: only(orders(['Ada', 'Ben', 'Cem', 'Dana']).filter(row => row.indexOf('Ada') > row.indexOf('Ben') && row.indexOf('Ben') > row.indexOf('Dana') && row.indexOf('Dana') > row.indexOf('Cem')))[1],
  'mosaik-kante': rim(5), mausgang: 4 * (3 - 2), 'produkt-reihe': 6 * 2, 'knopf-schaltung': (5 + 3) % 2 ? 'an' : 'aus', 'taucher-zeit': `${3 * 4 - 2 * 5} Meter darunter`, tastendruck: 3 * 2 * 2 + 3,
  'schloss-ordnen': only(orders(['2', '4', '7']).map(code => code.join('')).filter(code => code.includes('74') && !code.endsWith('2'))),
  'fossil-ecken': only(orders(['Zahn', 'Kralle', 'Ei', 'Abdruck']).filter(row => row.indexOf('Abdruck') === row.indexOf('Zahn') + 1 && row.indexOf('Zahn') < row.indexOf('Kralle') && row.indexOf('Kralle') < row.indexOf('Ei')))[2],
  'kette-gewicht': (300 - 100) / 2, 'fuenf-ziffern': only(range(100, 999).map(String).filter(code => [...code].every(digit => Number(digit) % 2 === 0) && Number(code[1]) === 2 * Number(code[0]) && Number(code[2]) === Number(code[1]) - 6)),
  'abfahrt-karten': only([8, 3, 5, 7].filter(sum => !range(1, 4).some(a => range(1, 4).some(b => a !== b && a + b === sum)))),
  'zahnrad-zwanzig': ['', 'Einmal', 'Zweimal'][20 / 10], 'geheimschrift-eins': shift('IVOE', -1), 'schnecke-mauer': ['', 'ersten', 'zweiten', 'dritten'][snail(5)], 'drei-toechter': 3 + 1,
  abpfiff: clock(15 * 60 + 45 + 15 + 45), kuchendieb: culprit(['Ben', 'Lia', 'Tim'], 1, [who => who === 'Lia', who => who !== 'Lia', who => who !== 'Tim']),
  'takte-zaehlen': 8 * 4, 'noch-120-kilometer': 120 / 60, gedankenzahl: 4 + 6,
  'drei-behauptungen': culprit(['Rot', 'Blau', 'Grün'], 2, [box => box === 'Blau', box => box !== 'Blau', box => box === 'Grün']),
  'faehre-intervalle': clock(8 * 60 + both(18, 24)), schnurteile: only(range(1, 70).filter(short => short + short * 2 + short * 4 === 70)),
  'musik-kreuz': ['', 'Einmal', 'Zweimal', 'Dreimal'][range(1, 30).filter(second => second % 4 === 0 && second % 6 === 0).length], 'karton-perlen': 18 / 2 + 3, 'stern-plan': 3 * 4 * 2, mischwasser: 20 / 2, 'zwei-drittel': `Der ${1 - 3 / 4 > 1 - 5 / 6 ? 'erste' : 'zweite'} um 1/${Math.round(1 / (5 / 6 - 3 / 4))}`,
  'insel-zu-eins': 3 * 2, 'mechanische-uhr': clock(15 * 60 - 6 * 5), 'kalender-sprung': weekdays[(1 + 100) % 7], 'ton-muster': both(7, 11), 'paar-folge': 5 * 4 / 2,
  leuchtcode: range(0, 26).filter(code => code % 3 !== Math.floor(code / 3) % 3 && Math.floor(code / 3) % 3 !== Math.floor(code / 9)).length,
  hundegewicht: only(range(1, 41).filter(small => small + 2 * small + 6 === 42)), 'seil-freie-laenge': (100 - 72) / 4, 'seerosen-teich': 20 - 1,
  'schlaeger-und-ball': only(range(1, 1100).filter(ball => ball + ball + 1000 === 1100)), 'nur-durch-sich': only([29, 27, 33, 21].filter(value => range(2, value - 1).every(divisor => value % divisor))),
  'geheimschrift-drei': shift('GLHE', -3), 'quadrate-zaehlen': 9 + 4 + 1, 'zug-im-tunnel': (400 + 200) / 20, 'papier-falten': 2 ** 4,
  'strecke-schnitt': 240 / (120 / 60 + 120 / 40), 'rabatt-rueckweg': `${Math.round(100 - 100 * .8 * 1.2)} Prozent darunter`, 'wuerfel-weder-noch': `${dice.filter(roll => roll.includes(6)).length}/36`, 'gefaerbter-wuerfel': twoFaces,
  'genau-ein-wort': only(liars), familienalter: only(range(1, 60).filter(child => 3 * child + 12 === 2 * (child + 12))),
  'auswahl-ohne': `1/${pairs(['r', 'r', 'b', 'b']).length / pairs(['r', 'r', 'b', 'b']).filter(([a, b]) => a === b).length}`, kistenleiter: 2 * (5 + 2) + 1,
  ueberholrunde: only(range(1, 500).filter(second => second / 40 - second / 60 >= 1 - 1e-9).slice(0, 1)),
  'brueder-und-schwestern': only(range(1, 9).flatMap(girls => range(1, 9).filter(boys => girls - 1 === boys && girls === 2 * (boys - 1)).map(boys => girls + boys))),
  'gleicher-geburtstag': birthday(), 'halb-vier': 180 - (3.5 * 30), 'ziffer-neun': range(1, 100).join('').split('9').length - 1,
  'vier-verdaechtige': culprit(['Anna', 'Bert', 'Carl', 'Dora'], 3, [who => who === 'Bert', who => who === 'Dora', who => who !== 'Carl', who => who !== 'Dora']),
  resttank: ((180 * 6 / 100) - 9).toFixed(1).replace('.', ','), 'zins-auf-zins': Math.round(Math.log(2) / Math.log(1.07)), 'neun-kugeln': only(range(1, 9).filter(count => 3 ** count >= 9).slice(0, 1))
};

test('calculated answers match the answers in the deck and no wrong choice fits as well', () => {
  const words = (answer: string) => answer.replace(/[„“]/g, '').split(/[\s]+/);
  const wrong = Object.entries(computed).flatMap(([slug, value]) => {
    const question = QUESTION_BANK.find(item => item.id === `knobel-${slug}`);
    const fitting = question?.answers.filter(answer => answer === value || answer === `${value}-mal` || words(answer).includes(String(value)));
    return fitting?.length === 1 && fitting[0] === question?.answers[question.correctIndex] ? [] : [`${slug}: gerechnet ${value}, passend ${JSON.stringify(fitting)}`];
  });
  assert.deepEqual(wrong, []);
});

test('word puzzles read as promised', () => {
  for (const word of ['Lagerregal', 'Reliefpfeiler', 'Otto', 'Rentner']) assert.equal(reversed(word), word.toLowerCase());
  for (const word of ['Gartenzaun', 'Regenschirm', 'Kartenhaus']) assert.notEqual(reversed(word), word.toLowerCase());
});
