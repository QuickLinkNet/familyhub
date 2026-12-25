import { RocketLaunchRounded, StarRounded } from '@mui/icons-material';

export const sectorSize = 15;
export const sectors = [
  { name: 'Erdorbit', symbol: '🌍' },
  { name: 'Mondbasis', symbol: '🌙' },
  { name: 'Ringplanet', symbol: '🪐' },
  { name: 'Kometenfeld', symbol: '☄️' }
] as const;

export function LevelTiles({ sector, index, solved, onChoose }: {
  sector: number; index: number; solved: readonly number[]; onChoose: (index: number) => void;
}) {
  const first = sector * sectorSize;
  return <div className="sh-map-grid">
    <svg viewBox="0 0 500 300" preserveAspectRatio="none" className="sh-route" aria-hidden="true">
      <path d="M50 50 H425 Q450 50 450 75 V125 Q450 150 425 150 H75 Q50 150 50 175 V225 Q50 250 75 250 H450" />
    </svg>
    {Array.from({ length: sectorSize }, (_, offset) => {
      const level = first + offset;
      const cleared = solved.includes(level);
      const row = Math.floor(offset / 5);
      const column = offset % 5;
      return <button key={level} type="button" aria-current={level === index ? 'step' : undefined}
        data-cleared={cleared} aria-label={`Level ${level + 1}${cleared ? ', gelöst' : ''}`}
        style={{ gridRow: row + 1, gridColumn: row % 2 === 0 ? column + 1 : 5 - column }}
        onClick={() => onChoose(level)}>
        <span>{level + 1}</span>
        {cleared ? <StarRounded aria-hidden="true" /> : level === index && <RocketLaunchRounded aria-hidden="true" />}
      </button>;
    })}
  </div>;
}
