import { paletteAccent } from '../../theme/paletteAccent';
import { HouseGable, HouseWindow, type HouseMember } from './HouseWindow';

interface FamilyHouseProps {
  /** Wer noch keinen Namen hat, dessen Fenster bleibt dunkel. */
  members: HouseMember[];
  /** Steht auf dem Schild über der Tür. Ohne Angabe gibt es kein Schild. */
  name?: string;
  /** Fenster mit grünem Rahmen. */
  selected?: number;
  open?: boolean;
  className?: string;
}

const floorHeight = 122;
const columns = [-140, 0, 140];

/** 1 bis 5 Personen: ein Stockwerk, 6 bis 8: zwei, 9 bis 12: drei. */
const floorsFor = (count: number) => Math.min(3, Math.max(1, Math.ceil((count - 2) / 3)));

function HouseSign({ name }: { name: string }) {
  const text = name.length > 28 ? `${name.slice(0, 27).trimEnd()}…` : name;
  const size = Math.min(32, 330 / (Math.max(text.length, 1) * .46));
  const width = Math.max(150, text.length * size * .42 + 44);
  return (
    <g transform="rotate(-1.2)">
      <rect x={-width / 2} y="-182" width={width} height="42" rx="9" fill="var(--house-wood)" />
      <rect x={-width / 2 + 4} y="-178" width={width - 8} height="34" rx="6" fill="none" stroke="var(--house-ink)" strokeOpacity=".35" strokeWidth="1.5" />
      <text className="fh-house-sign" y="-151" textAnchor="middle" fontSize={size}>{text}</text>
    </g>
  );
}

function HouseDoor({ open }: { open: boolean }) {
  return (
    <>
      <path d="M-46 0v-72a46 46 0 0 1 92 0V0z" fill="var(--house-frame)" />
      <path d="M-38 0v-70a38 38 0 0 1 76 0V0z" fill={open ? 'var(--house-glow)' : 'var(--house-door)'} />
      {open ? (
        <g className="fh-house-door-open">
          <path d="M-38 0v-70a38 38 0 0 1 10-25L-64-78V16z" fill="var(--house-door-shade)" />
          <path d="M-38 0h76l34 44H-72z" fill="var(--house-glow)" opacity=".55" />
          <circle cx="-57" cy="-30" r="4" fill="var(--house-brass)" />
        </g>
      ) : (
        <>
          <circle cy="-70" r="15" fill="var(--house-glow)" />
          <path d="M0-85v30M-15-70h30" stroke="var(--house-door-shade)" strokeWidth="3.5" />
          <circle cx="24" cy="-34" r="4.5" fill="var(--house-brass)" />
        </>
      )}
    </>
  );
}

/** Das Haus der Familie: jede Person bekommt ein Fenster in ihrer Farbe. Reine Dekoration. */
export function FamilyHouse({ members, name, selected, open = false, className }: FamilyHouseProps) {
  const floors = floorsFor(members.length);
  const top = -(floorHeight * floors + 184);
  const height = -top + 250;
  const windows = [[-140, -82], [140, -82], ...Array.from({ length: floors }, (_, floor) => columns.map(x => [x, -(246 + floorHeight * floor)])).flat()];
  const lit = members.map(member => (member.name.trim().length >= 2 ? { name: member.name.trim(), color: paletteAccent(member.color).base } : null));
  return (
    <svg className={`fh-family-house${className ? ` ${className}` : ''}`} viewBox={`-330 ${-height} 660 ${height + 44}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <ellipse cy="8" rx="300" ry="30" fill="var(--house-shadow)" />
      <path d="M-48 4C-56 20-72 34-96 44H96C72 34 56 20 48 4z" fill="var(--house-path)" opacity=".9" />
      <g key={floors} className="fh-house-body">
        <rect x="112" y={top - 170} width="48" height="130" fill="var(--house-roof-shade)" />
        <rect x="104" y={top - 180} width="64" height="16" rx="5" fill="var(--house-roof)" />
        {lit.some(Boolean) && <g className="fh-house-smoke"><circle cx="140" cy={top - 202} r="12" /><circle cx="154" cy={top - 226} r="16" /></g>}
        <path d={`M-215 0V${top}L0 ${top - 168} 215 ${top}V0z`} fill="var(--house-wall)" />
        <rect x="-215" y="-16" width="430" height="16" fill="var(--house-wall-shade)" />
        <path d={`M-248 ${top + 20}L0 ${top - 174} 248 ${top + 20}`} fill="none" stroke="var(--house-roof)" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M-248 ${top + 33}L0 ${top - 161} 248 ${top + 33}`} fill="none" stroke="var(--house-roof-shade)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <HouseGable y={top - 66} member={lit[windows.length] ?? null} selected={selected === windows.length} />
        {windows.map(([x, y], index) => <HouseWindow key={index} x={x} y={y} member={lit[index] ?? null} selected={selected === index} />)}
      </g>
      <HouseDoor open={open} />
      {name !== undefined && <HouseSign name={name.trim()} />}
      <g fill="var(--fh-login-hill-3)"><circle cx="-232" cy="-14" r="30" /><circle cx="-268" cy="-2" r="24" /><circle cx="236" cy="-12" r="28" /></g>
      <g fill="var(--house-blossom)"><circle cx="-240" cy="-24" r="5" /><circle cx="-222" cy="-8" r="5" /><circle cx="240" cy="-20" r="5" /></g>
    </svg>
  );
}
