import { StarRounded } from '@mui/icons-material';
import { Stars } from '../../../components/atoms/Stars';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { PersonRow } from '../../../components/molecules/PersonRow';
import { relativeMoment } from '../../../utils/dates';
import type { RewardActivity, RewardActivityType } from '../types/reward';

const kinds: Record<RewardActivityType, string> = { EARNED: '', BONUS: 'Bonus · ', REDEEMED: 'Eingelöst · ' };

/** Wofür es Sterne gab und wofür sie ausgegeben wurden. */
export function StarBook({ entries }: { entries: RewardActivity[] }) {
  return (
    <div className="fh-star-book">
      <PanelCard title="Sternenbuch" icon={<StarRounded />}>
        {entries.length ? (
          <div className="fh-person-rows" role="list" tabIndex={0} aria-label="Einträge im Sternenbuch">
            {entries.map(entry => (
              <PersonRow
                key={entry.id}
                person={{ name: entry.memberName, color: entry.memberColor }}
                title={entry.rewardTitle ?? entry.taskTitle ?? entry.reason}
                note={`${entry.memberName} · ${kinds[entry.type]}${relativeMoment(entry.createdAt)}`}
                end={<Stars value={entry.points} signed />}
              />
            ))}
          </div>
        ) : <p className="fh-form-hint">Noch ist das Sternenbuch leer. Verknüpft Sterne mit einer Aufgabe und legt los.</p>}
      </PanelCard>
    </div>
  );
}
