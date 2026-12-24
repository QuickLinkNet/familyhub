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
    {Array.from({ length: sectorSize }, (_, offset) => {
      const level = first + offset;
      const cleared = solved.includes(level);
      return <button key={level} type="button" aria-current={level === index ? 'step' : undefined}
        data-cleared={cleared} aria-label={`Level ${level + 1}${cleared ? ', gelöst' : ''}`}
        onClick={() => onChoose(level)}>
        {level + 1}
        {cleared ? <StarRounded aria-hidden="true" /> : level === index && <RocketLaunchRounded aria-hidden="true" />}
      </button>;
    })}
  </div>;
}
