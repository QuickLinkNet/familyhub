import { paletteAccent } from '../../../theme/paletteAccent';
import { getInitials } from '../../../components/atoms/MemberAvatar';
import type { Point } from '../utils/portraitLayout';

/** Ein Muster je Farbe, damit nicht nur die Farbe die Personen unterscheidet. */
const patterns: Record<string, { d: string; stroke?: number }> = {
  clay: { d: 'M0 5h26M0 18h26', stroke: 5 },
  plum: { d: 'M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0zM22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0z' },
  dove: { d: 'M6 0v26M19 0v26', stroke: 3 },
  sage: { d: 'M0 9l6.5-6 6.5 6 6.5-6 6.5 6M0 22l6.5-6 6.5 6 6.5-6 6.5 6', stroke: 3 },
  butter: { d: 'M13 4l2.5 6.5L22 13l-6.5 2.5L13 22l-2.5-6.5L4 13l6.5-2.5z' },
  rose: { d: 'M0 7h26M0 20h26M7 0v26M20 0v26', stroke: 2.5 },
  teal: { d: 'M0 7q6.5-7 13 0t13 0M0 20q6.5-7 13 0t13 0', stroke: 3 },
  stone: { d: 'M-4 10L10 -4M-4 30L30 -4M16 30L30 16', stroke: 4 },
};

/** Muster und Glanzlicht, einmal je SVG. `id` trennt mehrere Bilder auf einer Seite. */
export function FigureDefs({ id, size = 1 }: { id: string; size?: number }) {
  return (
    <defs>
      <radialGradient id={`${id}-shine`} cx=".3" cy=".25" r=".9">
        <stop offset="0" stopColor="white" stopOpacity=".42" />
        <stop offset=".6" stopColor="white" stopOpacity="0" />
      </radialGradient>
      {Object.entries(patterns).map(([color, { d, stroke }]) => (
        <pattern key={color} id={`${id}-${color}`} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform={`scale(${size})`}>
          <path d={d} className={stroke ? 'fh-figure-lines' : 'fh-figure-dots'} strokeWidth={stroke} />
        </pattern>
      ))}
    </defs>
  );
}

export interface FamilyFigureProps {
  /** Wie bei `FigureDefs`. */
  defs: string;
  name: string;
  color: string;
  avatarUrl?: string | null;
  x: number;
  ground: number;
  scale: number;
  share: number;
  left: Point;
  right: Point;
  wavesLeft?: boolean;
  wavesRight?: boolean;
  selected?: boolean;
  paused?: boolean;
  crowned?: boolean;
  onSelect?: () => void;
}

/** Eine Person im Familienbild: Mantel in ihrer Farbe, Anfangsbuchstabe als Gesicht. */
export function FamilyFigure({ defs, name, color, avatarUrl, x, ground, scale, share, left, right, wavesLeft, wavesRight, selected, paused, crowned, onSelect }: FamilyFigureProps) {
  const accent = paletteAccent(color);
  const height = scale * share;
  const head = scale * 0.118 * (share < 0.7 ? 0.9 : 1);
  const headY = ground - height + head;
  const neck = headY + head * 1.02;
  const body = height * 0.165;
  const hem = ground - height * 0.13;
  const hemWidth = height * 0.235;
  const arm = (hand: Point, side: -1 | 1) => {
    const shoulder = { x: x + side * body * 0.75, y: neck + height * 0.1 };
    return `M${shoulder.x} ${shoulder.y}Q${shoulder.x + side * height * 0.1} ${shoulder.y + height * 0.12} ${hand.x} ${hand.y}`;
  };
  const coat = `M${x - body * 0.62} ${neck + height * 0.03}Q${x} ${neck - height * 0.05} ${x + body * 0.62} ${neck + height * 0.03}Q${x + body * 1.15} ${neck + height * 0.1} ${x + hemWidth} ${hem}Q${x} ${hem + height * 0.045} ${x - hemWidth} ${hem}Q${x - body * 1.15} ${neck + height * 0.1} ${x - body * 0.62} ${neck + height * 0.03}z`;
  const initials = getInitials(name) || '?';
  return (
    <g className={`fh-figure${selected ? ' is-selected' : ''}${paused ? ' is-paused' : ''}`} style={accent.css} onClick={onSelect}>
      <ellipse className="fh-figure-shadow" cx={x} cy={ground + 2} rx={hemWidth * 1.25} ry={scale * 0.034} />
      <path className="fh-figure-legs" strokeWidth={scale * 0.05} d={`M${x - body * 0.5} ${hem - 4}V${ground - scale * 0.03}M${x + body * 0.5} ${hem - 4}V${ground - scale * 0.03}`} />
      <path className="fh-figure-boots" strokeWidth={scale * 0.052} d={`M${x - body * 0.72} ${ground - scale * 0.015}h${body * 0.36}M${x + body * 0.36} ${ground - scale * 0.015}h${body * 0.36}`} />
      <path className={`fh-figure-arm${wavesLeft ? ' is-waving-left' : ''}`} strokeWidth={scale * 0.05} d={arm(left, -1)} />
      <path className={`fh-figure-arm${wavesRight ? ' is-waving-right' : ''}`} strokeWidth={scale * 0.05} d={arm(right, 1)} />
      <path className="fh-figure-coat" d={coat} />
      <path d={coat} fill={`url(#${defs}-${accent.id})`} />
      <path className="fh-figure-scarf" strokeWidth={head * 0.42} d={`M${x - head * 0.72} ${neck}Q${x} ${neck + head * 0.5} ${x + head * 0.72} ${neck}`} />
      <path className="fh-figure-scarf" strokeWidth={head * 0.38} d={`M${x + head * 0.42} ${neck + head * 0.12}l${head * 0.16} ${head * 0.95}`} />
      <circle className="fh-figure-rim" cx={x} cy={headY} r={head * 1.09} />
      <circle className="fh-figure-head" cx={x} cy={headY} r={head} />
      {avatarUrl
        ? <image href={avatarUrl} x={x - head} y={headY - head} width={head * 2} height={head * 2} preserveAspectRatio="xMidYMid slice" style={{ clipPath: 'circle(50%)' }} />
        : <>
          <circle cx={x} cy={headY} r={head} fill={`url(#${defs}-shine)`} />
          <text x={x} y={headY + head * 0.33} textAnchor="middle" fontSize={head * (initials.length > 1 ? 0.8 : 0.96)}>{initials}</text>
        </>}
      {crowned && <path className="fh-figure-crown" d="M-16 0L-19-17-9-9 0-22 9-9 19-17 16 0z" transform={`translate(${x} ${headY - head * 0.92}) scale(${head / 24})`} />}
    </g>
  );
}
