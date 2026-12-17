import { Link } from 'react-router-dom';

interface ArmProps {
  y: number;
  turn: number;
  to: string;
  label: string;
  tone: 'sage' | 'clay' | 'dove';
  left?: boolean;
}

function Arm({ y, turn, to, label, tone, left = false }: ArmProps) {
  return (
    <Link className={`fh-signpost-arm is-${tone}`} to={to} aria-label={label}>
      <g transform={`translate(150 ${y}) rotate(${turn})`}>
        <path className="is-board" d={left ? 'M118-31H-92L-126 0l34 31h210z' : 'M-118-31H92L126 0 92 31h-210z'} />
        <path className="is-line" d={left ? 'M110-23H-88L-114 0l26 23h198z' : 'M-110-23H88L114 0 88 23h-198z'} />
        <text y="11" textAnchor="middle">{label}</text>
      </g>
    </Link>
  );
}

/** Wegweiser mit drei Armen, jeder ist ein echter Link. */
export function Signpost() {
  return (
    <svg className="fh-signpost" viewBox="0 0 300 440">
      <g aria-hidden="true">
        <ellipse cx="150" cy="428" rx="90" ry="12" fill="var(--house-shadow)" />
        <rect x="140" y="20" width="20" height="410" rx="8" fill="var(--sign-post)" />
        <circle cx="150" cy="18" r="14" fill="var(--house-wood)" />
      </g>
      <Arm y={84} turn={-4} to="/" label="Übersicht" tone="sage" />
      <Arm y={166} turn={3} to="/calendar" label="Kalender" tone="clay" left />
      <Arm y={248} turn={2} to="/help" label="Hilfe" tone="dove" />
      <g aria-hidden="true">
        <g fill="var(--fh-login-hill-3)"><circle cx="112" cy="424" r="20" /><circle cx="90" cy="432" r="15" /><circle cx="190" cy="426" r="17" /></g>
        <g fill="var(--house-blossom)"><circle cx="108" cy="416" r="4" /><circle cx="192" cy="420" r="4" /></g>
      </g>
    </svg>
  );
}
