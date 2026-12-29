import { FACES } from '../golfer/faces';
import { BOOSTS, TRICKS } from '../model/boost';
import type { Hole } from '../model/hole';
import { ITEM_IDS, ITEMS } from '../model/items';
import { LATE } from '../play/meter';
import type { Player } from '../play/referee';
import type { Chart } from './chart';
import s from './hud.module.css';

const polar = (r: number, deg: number, cx = 300, cy = 326) => { const a = ((deg - 90) * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r].map((v) => v.toFixed(1)).join(' '); };
export const bow = (r: number, a: number, b: number) => `M ${polar(r, a)} A ${r} ${r} 0 0 1 ${polar(r, b)}`;
/** Ort auf der Profi-Leiste in Prozent: links vom Ball ist noch ein Stück Platz für zu späte Tipps. */
export const onBar = (at: number) => `${(((at + LATE) / (1 + LATE)) * 100).toFixed(2)}%`;

/** Namen kommen aus den Konten: nie ungeprüft als HTML einsetzen. */
export const safe = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Der Schwungbogen: ein Tipp genügt. Die grüne Zone ist breit, die goldene Mitte schmal. Für Profis liegt darüber die Leiste. */
const swing = () => `<div class="${s.swing}"><svg viewBox="0 0 600 250" aria-hidden="true">
    <path d="${bow(250, -61, 61)}" class="${s.bowRim}"/><path d="${bow(250, -60, 60)}" class="${s.bowTrack}"/>
    <path class="${s.bowGood}"/><path class="${s.bowPerfect}"/>
    ${[-45, -30, 30, 45].map((d) => `<path d="M ${polar(238, d)} L ${polar(262, d)}" class="${s.bowTick}"/>`).join('')}
    <g><path d="M300 108 L285 44 Q300 33 315 44 Z" class="${s.bowNeedle}"/></g></svg>
    <div class="${s.bar}" aria-hidden="true"><span class="${s.barHint}"></span><div><i class="${s.barFill}"></i><i class="${s.barGood}"></i><i class="${s.barPerfect}"></i><i class="${s.barPlan}"></i><i class="${s.barMark}"></i></div></div>
    <button class="${s.hit}" type="button"><i class="${s.golfball}"></i><b>Schlag</b></button></div>`;

const power = () => `<div class="${s.power}" role="slider" aria-label="Kraft" aria-valuemin="5" aria-valuemax="100" tabindex="0">
    <span class="${s.powerName}">Kraft</span><div class="${s.powerTrack}"><i class="${s.powerFill}"></i><b class="${s.powerKnob}">0</b></div></div>`;

const club = () => `<button class="${s.club}" type="button"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M46 6 L24 44" class="${s.shaft}"/>
    <path d="M27 38 C18 36 6 42 7 50 C8 57 24 56 30 50 C33 46 31 40 27 38Z" class="${s.clubhead}"/></svg><span><b></b><em></em></span></button>`;

const spin = () => `<button class="${s.spin}" type="button"><i class="${s.golfball} ${s.big}"><u></u></i><span><b>Drall</b><em>gerade</em></span></button>
    <div class="${s.spinPad}" hidden><span class="${s.far}">läuft weiter</span><span class="${s.left}">Kurve</span><i class="${s.golfball}"><u></u></i>
    <span class="${s.right}">Kurve</span><span class="${s.near}">stoppt</span></div>`;

/** Turbo und Helfer: ein Knopf zeigt, was gewählt ist, darüber klappt die Auswahl auf. */
const row = (key: string, icon: string, name: string, hint: string, extra: string) => `<button type="button" data-pick="${key}"><i>${icon}</i><span><b>${name}</b><em>${hint}</em></span>${extra}</button>`;
const turbo = () => `<button class="${s.turbo}" type="button"><span class="${s.slots}">${'<i><u></u></i>'.repeat(3)}</span><b>Turbo</b></button>
    <div class="${s.turboPad}" hidden>${BOOSTS.map((b) => row(b, TRICKS[b].icon, TRICKS[b].name, TRICKS[b].hint, `<small>${'<u></u>'.repeat(TRICKS[b].cost)}</small>`)).join('')}</div>`;
const items = () => `<button class="${s.items}" type="button"><i>🎒</i><b>Helfer</b></button>
    <div class="${s.itemsPad}" hidden>${ITEM_IDS.map((id) => row(id, ITEMS[id].icon, ITEMS[id].name, ITEMS[id].hint, '<small></small>')).join('')}</div>`;

export const badges = (players: Player[]) => players.map((p) => `<li style="--pc:${safe(p.color)}"><img src="${FACES[p.who]}" alt=""/><b>0</b><span>${safe(p.name)}</span></li>`).join('');

export const hudMarkup = ({ number, name }: Hole, chart: Chart, picture: string) => `<div class="${s.hole}"><strong>${number}</strong><div><b>${name}</b><span></span></div></div>
    <ol class="${s.players}"></ol>${chart.markup(picture)}${power()}${swing()}${club()}${spin()}${turbo()}${items()}
    <div class="${s.turn}" role="status" hidden></div><div class="${s.pop}"></div><div class="${s.result}" role="status"></div>`;
