import type { FamilyMember } from '../types/familyMember';
import { ageOf } from './birthdays';

export interface Point { x: number; y: number }

export interface FigurePlace {
  member: FamilyMember;
  x: number;
  /** Boden, auf dem die Figur steht. */
  ground: number;
  /** Höhe eines Erwachsenen in dieser Reihe. */
  scale: number;
  /** Anteil davon für diese Figur. */
  share: number;
  left: Point;
  right: Point;
  wavesLeft: boolean;
  wavesRight: boolean;
}

export interface PortraitLayout {
  figures: FigurePlace[];
  /** Höhe eines Erwachsenen ohne Platznot, Maß für die Landschaft. */
  scale: number;
  ground: number;
  /** Namen passen nicht ins Bild und stehen darunter. */
  namesBelow: boolean;
}

const twoRowsFrom = 7;
const isChild = (member: FamilyMember) => member.role === 'CHILD';

const byAge = (a: FamilyMember, b: FamilyMember) =>
  (a.birthDate ?? '9999').localeCompare(b.birthDate ?? '9999') || a.name.localeCompare(b.name, 'de') || a.id.localeCompare(b.id);

/** Kinder in der Mitte, Erwachsene abwechselnd links und rechts außen. */
export function portraitOrder(members: FamilyMember[]) {
  const left: FamilyMember[] = [];
  const right: FamilyMember[] = [];
  members.filter(member => !isChild(member)).sort(byAge).forEach((member, index) => (index % 2 === 0 ? left.push(member) : right.unshift(member)));
  return [...left, ...members.filter(isChild).sort(byAge), ...right];
}

function heightShares(members: FamilyMember[], today: string) {
  const adults = members.filter(member => !isChild(member)).sort(byAge);
  return new Map(members.map(member => {
    if (!isChild(member)) return [member.id, adults.indexOf(member) % 2 === 0 ? 1 : 0.95];
    const age = ageOf(member, today);
    return [member.id, age === null ? 0.7 : Math.min(0.92, Math.max(0.46, 0.39 + 0.037 * age))];
  }));
}

/** Eine Reihe, in der sich Nachbarn an der Hand halten und die äußeren winken. */
function placeRow(row: FamilyMember[], shares: Map<string, number>, width: number, ground: number, wanted: number): FigurePlace[] {
  const share = (index: number) => shares.get(row[index].id) ?? 1;
  const gaps = row.slice(1).map((_member, index) => share(index) + share(index + 1) + 0.6);
  const total = gaps.reduce((sum, gap) => sum + gap, 0);
  const room = width * (row.length > 5 ? 0.8 : 0.68);
  const scale = total === 0 ? wanted : Math.min(wanted, room / (total * 0.17));
  const unit = total === 0 ? 0 : Math.min(scale * 0.235, room / total);
  let x = (width - total * unit) / 2;
  const xs = row.map((_member, index) => (index === 0 ? x : (x += gaps[index - 1] * unit)));
  const feet = (index: number) => ground + (index % 2 ? scale * 0.045 : 0);
  const hand = (a: number, b: number): Point => ({ x: (xs[a] + xs[b]) / 2 - (share(a) - share(b)) * unit * 0.45, y: ground - scale * (Math.min(share(a), share(b)) * 0.42 + 0.02) });
  const wave = (index: number, side: number): Point => ({ x: xs[index] + side * scale * share(index) * (width < 600 ? 0.23 : 0.3), y: ground - scale * share(index) * 0.84 });
  const last = row.length - 1;
  return row.map((member, index) => ({
    member,
    x: xs[index],
    ground: feet(index),
    scale,
    share: share(index),
    left: index === 0 ? wave(index, -1) : hand(index - 1, index),
    right: index === last ? wave(index, 1) : hand(index, index + 1),
    wavesLeft: index === 0,
    wavesRight: index === last,
  }));
}

export function portraitLayout(members: FamilyMember[], width: number, height: number, today: string): PortraitLayout {
  const narrow = width < 600;
  const namesBelow = members.length >= twoRowsFrom || (narrow && members.length >= 6);
  const ground = height - (namesBelow ? 26 : narrow ? 62 : Math.min(90, height * 0.18));
  const scale = Math.min(height * 0.56, Math.max(width * 0.36, Math.min(168, width * 0.47)));
  const ordered = portraitOrder(members);
  const shares = heightShares(members, today);
  const adults = ordered.filter(member => !isChild(member));
  const children = ordered.filter(isChild);
  const inTwoRows = members.length >= twoRowsFrom && adults.length > 0 && children.length > 0;
  const figures = inTwoRows
    ? [...placeRow(adults, shares, width, ground - scale * 0.2, scale), ...placeRow(children, shares, width, ground, scale * 0.86)]
    : placeRow(ordered, shares, width, ground, scale);
  return { figures, scale, ground, namesBelow };
}
