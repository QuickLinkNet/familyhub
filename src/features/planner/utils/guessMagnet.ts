import { magnetCatalogue } from '../constants/magnetCatalogue.ts';
import type { MagnetFace, MagnetGroupKey, PlannerItem } from '../types/planner';

/** Wortteile, die im Kalender oft stehen, und der passende Magnet. Der erste Treffer zählt. */
const hints: [RegExp, string | [icon: string, group: MagnetGroupKey]][] = [
  [/zahn|kfo|kieferorth/, 'Zahnarzt'],
  [/tierarzt|tierärzt/, ['🐾', 'termine']],
  [/arzt|ärzt|praxis|impf|vorsorge|klinik|krankenhaus|hausarzt/, 'Arzt'],
  [/kindergeburtstag|geburtstagsfeier/, 'Geburtstagsparty'],
  [/geburtstag|wird \d+/, 'Geburtstag'],
  [/haare|friseur|frisör/, 'Friseur'],
  [/klavier|gitarre|geige|flöte|schlagzeug|musikschule/, 'Musikunterricht'],
  [/eltern(abend|sprechtag|gespräch)/, 'Elternabend'],
  [/schwimm/, 'Schwimmkurs'],
  [/turnen|turn(verein|halle)/, 'Turnen'],
  [/training|fitness|yoga|joggen/, 'Training'],
  [/\b(oma|opa)\b|großeltern/, 'Oma und Opa'],
  [/müll|tonne|gelber sack/, 'Müll rausbringen'],
  [/einkauf/, 'Einkaufen'],
  [/werkstatt|tüv|reifen/, ['🚗', 'aufgaben']],
  [/flug(hafen)?\b|abflug/, ['✈️', 'freizeit']],
  [/handwerker|monteur|reparatur/, ['🛠️', 'termine']],
  [/kita|kindergarten/, ['🧸', 'termine']],
  [/schul/, ['🏫', 'termine']],
  [/meeting|besprechung|konferenz|schicht|dienst\b/, ['💼', 'alltag']],
  [/konzert|festival/, ['🎶', 'freizeit']],
  [/\bessen\b|abendessen|brunch|frühstück/, 'Restaurant'],
];

const emojiStart = /^(\p{Extended_Pictographic}(?:\p{Emoji_Modifier}|\uFE0F|\u200D\p{Extended_Pictographic})*)\s*/u;
/** Allgemeine Wörter kommen zuletzt dran: „Fußball Training“ ist Fußball. */
const general = new Set(['Training', 'Sport', 'Freizeit', 'Fest', 'Besuch']);
const byLength = [...magnetCatalogue].sort((a, b) => Number(general.has(a.title)) - Number(general.has(b.title)) || b.title.length - a.title.length);
const named = (title: string) => magnetCatalogue.find(magnet => magnet.title === title);
const lower = (text: string) => text.toLocaleLowerCase('de-DE');
/** Ganze Wörter, sonst stünde „Park“ auch beim Parkplatz. `\b` kennt keine Umlaute. */
const holdsWords = (text: string, words: string) => ` ${text.replace(/[^\p{L}\p{N}]+/gu, ' ')} `.includes(` ${words} `);

/** Errät Bild und Farbe aus dem Titel. Ein Emoji am Anfang gewinnt, dann der längste passende Magnet, zuletzt 📌. */
export function guessMagnet(title: string): MagnetFace {
  const emoji = emojiStart.exec(title);
  const text = emoji && title.length > emoji[0].length ? title.slice(emoji[0].length) : title;
  const known = lower(text);
  const hint = hints.find(([pattern]) => pattern.test(known))?.[1];
  const found = byLength.find(magnet => magnet.title !== 'Termin' && holdsWords(known, lower(magnet.title)));
  const match = found ?? (typeof hint === 'string' ? named(hint) : hint && { icon: hint[0], group: hint[1] });
  return { title: text, icon: emoji?.[1] ?? match?.icon ?? '📌', group: match?.group ?? 'termine' };
}

const holidayIcons: [RegExp, string][] = [[/weihnacht/, '🎄'], [/oster|karfreitag/, '🐣'], [/neujahr|silvester/, '🎆'], [/winter/, '⛄'], [/herbst/, '🍂'], [/sommer/, '☀️']];

/** Wie ein Magnet oder Band aussieht. Gespeicherte Bilder gewinnen, alles andere wird geraten. */
export function itemFace({ kind, title, icon, group, hidden, surprise }: Pick<PlannerItem, 'kind' | 'title' | 'icon' | 'group' | 'hidden' | 'surprise'>): MagnetFace {
  if (hidden) return surprise ? { title, icon: '❓', group: 'feste' } : { title, icon: '🔒', group: 'termine' };
  const holiday = holidayIcons.find(([pattern]) => pattern.test(lower(title)))?.[1];
  if (kind === 'BIRTHDAY') return { title, icon: '🎂', group: 'feste' };
  if (kind === 'SCHOOL_HOLIDAY') return { title, icon: holiday ?? '🏖️', group: 'freizeit' };
  if (kind === 'PUBLIC') return { title, icon: holiday ?? '🎉', group: 'besonders' };
  const guess = guessMagnet(title);
  const fallback = kind === 'TASK' && guess.icon === '📌' ? '✅' : guess.icon;
  return { title: icon ? title : guess.title, icon: icon ?? fallback, group: group ?? guess.group };
}
