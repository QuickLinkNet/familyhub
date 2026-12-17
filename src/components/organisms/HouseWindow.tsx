export interface HouseMember {
  name: string;
  color: string;
}

interface WindowProps {
  member: HouseMember | null;
  selected: boolean;
}

const initial = (member: HouseMember) => member.name[0].toUpperCase();

/** Ein Fenster: dunkel mit Sprossen oder warm beleuchtet mit Vorhang und Kugel. */
export function HouseWindow({ x, y, member, selected }: WindowProps & { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {selected && <><rect x="-52" y="-57" width="104" height="116" rx="20" fill="none" stroke="var(--house-frame)" strokeWidth="8" /><rect x="-52" y="-57" width="104" height="116" rx="20" fill="none" stroke="var(--house-mark)" strokeWidth="4" /></>}
      <rect x="-41" y="-46" width="82" height="92" rx="12" fill="var(--house-frame)" />
      <rect x="-34" y="-39" width="68" height="78" rx="7" fill="var(--house-glass-dark)" />
      {member ? (
        <g className="fh-house-light">
          <rect x="-34" y="-39" width="68" height="78" rx="7" fill="var(--house-glass-light)" />
          <path d="M-34-39h24c0 30-8 50-24 58zM34-39H10c0 30 8 50 24 58z" fill={member.color} opacity=".55" />
          <circle cy="12" r="23" fill={member.color} stroke="var(--house-ink)" strokeWidth="3.5" />
          <text className="fh-house-initial" y="20" textAnchor="middle">{initial(member)}</text>
        </g>
      ) : <path d="M0-39v78M-34 0h68" stroke="var(--house-frame)" strokeWidth="5" />}
      <rect x="-47" y="44" width="94" height="9" rx="4.5" fill="var(--house-frame)" />
    </g>
  );
}

/** Das runde Fenster im Giebel, der zwölfte Platz. */
export function HouseGable({ y, member, selected }: WindowProps & { y: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      {selected && <circle r="45" fill="none" stroke="var(--house-mark)" strokeWidth="4" />}
      <circle r="38" fill="var(--house-frame)" />
      <circle r="30" fill="var(--house-glass-dark)" />
      {member ? (
        <g className="fh-house-light">
          <circle r="30" fill="var(--house-glass-light)" />
          <circle r="21" fill={member.color} stroke="var(--house-ink)" strokeWidth="3" />
          <text className="fh-house-initial" y="8" textAnchor="middle">{initial(member)}</text>
        </g>
      ) : <path d="M0-30v60M-30 0h60" stroke="var(--house-frame)" strokeWidth="5" />}
    </g>
  );
}
