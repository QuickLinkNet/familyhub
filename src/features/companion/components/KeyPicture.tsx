import { paletteAccent } from '../../../theme/paletteAccent';

/** Der Schlüssel mit dem Anhänger der Person. Ohne Person ist er grau. */
export function KeyPicture({ person }: { person?: { name: string; color: string } }) {
  const metal = person ? 'var(--key-metal)' : 'var(--key-old)';
  return (
    <svg className="fh-door-picture is-key" viewBox="0 0 270 150" aria-hidden="true">
      <path d="M98 48c26-34 66-34 92-10" fill="none" stroke="var(--key-string)" strokeWidth="4" />
      <g transform="rotate(14 80 74)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="66" cy="72" r="37" stroke={metal} strokeWidth="17" />
        <path d="M103 72h118M196 72v30M172 72v22M217 72v24" stroke={metal} strokeWidth="16" />
        <path d="M34 60a35 35 0 0 1 28-25" stroke="var(--house-ink)" strokeOpacity=".6" strokeWidth="5" />
      </g>
      <circle cx="220" cy="44" r="39" fill="var(--house-ink)" />
      <circle cx="220" cy="44" r="32" fill={person ? paletteAccent(person.color).base : 'var(--key-tag-old)'} />
      <text x="220" y="56" textAnchor="middle">{person ? person.name.trim()[0]?.toUpperCase() : '?'}</text>
    </svg>
  );
}
