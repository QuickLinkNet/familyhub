import { FACES } from '../golfer/faces';
import { PAR, PIN, TEE } from '../model/course';
import type { Player } from '../play/referee';
import s from './hud.module.css';
import { MAP } from './snapshot';

const polar = (r: number, deg: number, cx = 300, cy = 326) => { const a = ((deg - 90) * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r].map((v) => v.toFixed(1)).join(' '); };
export const bow = (r: number, a: number, b: number) => `M ${polar(r, a)} A ${r} ${r} 0 0 1 ${polar(r, b)}`;
export const mapPoint = (x: number, z: number): [number, number] => [+(((x - MAP.x0) / (MAP.x1 - MAP.x0)) * 100).toFixed(1), +(((z - MAP.z1) / (MAP.z0 - MAP.z1)) * 150).toFixed(1)];
export const mapLine = (path: [number, number, number][]) => path.filter((_, i) => i % 5 === 0 || i === path.length - 1).map(([x, , z]) => mapPoint(x, z).join(',')).join(' ');

/** Namen kommen aus den Konten: nie ungeprüft als HTML einsetzen. */
export const safe = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Der Schwungbogen: ein Tipp genügt. Die grüne Zone ist breit, die goldene Mitte schmal. */
const swing = () => `<div class="${s.swing}"><svg viewBox="0 0 600 250" aria-hidden="true">
    <path d="${bow(250, -61, 61)}" class="${s.bowRim}"/><path d="${bow(250, -60, 60)}" class="${s.bowTrack}"/>
    <path class="${s.bowGood}"/><path class="${s.bowPerfect}"/>
    ${[-45, -30, 30, 45].map((d) => `<path d="M ${polar(238, d)} L ${polar(262, d)}" class="${s.bowTick}"/>`).join('')}
    <g><path d="M300 108 L285 44 Q300 33 315 44 Z" class="${s.bowNeedle}"/></g></svg>
    <button class="${s.hit}" type="button"><i class="${s.golfball}"></i><b>Schlag</b></button></div>`;

const map = (picture: string) => {
  const [px, py] = mapPoint(PIN.x, PIN.z), [tx, ty] = mapPoint(TEE.x, TEE.z);
  return `<div class="${s.map}"><div class="${s.mapCard}"><img src="${picture}" alt=""/><svg viewBox="0 0 100 150">
      <polyline class="${s.mapRoll}"/><polyline class="${s.mapDirect}"/><g></g>
      <circle cx="${tx}" cy="${ty}" r="3" class="${s.mapBall}"/><path d="M${px} ${py} v-11 l9 3.4 l-9 3.4" class="${s.mapFlag}"/></svg></div>
    <div class="${s.wind}"><svg viewBox="-50 -50 100 100"><g><path d="M0 -34 L22 8 L7 3 L7 30 L-7 30 L-7 3 L-22 8 Z"/></g></svg><span><b></b> m/s</span></div></div>`;
};

const power = () => `<div class="${s.power}" role="slider" aria-label="Kraft" aria-valuemin="5" aria-valuemax="100" tabindex="0">
    <span class="${s.powerName}">Kraft</span><div class="${s.powerTrack}"><i class="${s.powerFill}"></i><b class="${s.powerKnob}">0</b></div></div>`;

const club = () => `<button class="${s.club}" type="button"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M46 6 L24 44" class="${s.shaft}"/>
    <path d="M27 38 C18 36 6 42 7 50 C8 57 24 56 30 50 C33 46 31 40 27 38Z" class="${s.clubhead}"/></svg><span><b></b><em></em></span></button>`;

const spin = () => `<button class="${s.spin}" type="button"><i class="${s.golfball} ${s.big}"><u></u></i><span><b>Drall</b><em>gerade</em></span></button>
    <div class="${s.spinPad}" hidden><span class="${s.far}">läuft weiter</span><span class="${s.left}">Kurve</span><i class="${s.golfball}"><u></u></i>
    <span class="${s.right}">Kurve</span><span class="${s.near}">stoppt</span></div>`;

export const badges = (players: Player[]) => players.map((p) => `<li style="--pc:${safe(p.color)}"><img src="${FACES[p.who]}" alt=""/><b>0</b><span>${safe(p.name)}</span></li>`).join('');

export const hudMarkup = (picture: string) => `<div class="${s.hole}"><strong>3</strong><div><b>Mühlenbucht</b><span>Par ${PAR}</span></div></div>
    <ol class="${s.players}"></ol>${map(picture)}${power()}${swing()}${club()}${spin()}
    <div class="${s.turn}" role="status" hidden></div><div class="${s.pop}"></div><div class="${s.result}" role="status"></div>`;

