import { AddRounded, CardGiftcardRounded, DeleteOutlineRounded, UndoRounded } from '@mui/icons-material';
import { Button, ButtonBase, IconButton } from '@mui/material';
import { Stars } from '../../../components/atoms/Stars';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { StatePanel } from '../../../components/molecules/StatePanel';
import type { RewardsView, WishState } from '../hooks/useRewardsView';
import type { Reward } from '../types/reward';
import { starsLabel } from '../utils/wishes';

interface RewardItemProps {
  reward: Reward;
  state: WishState;
  missing: number;
  /** Kinder fragen an, Erwachsene lösen direkt ein. */
  isAdult: boolean;
  onOpen: () => void;
  onRedeem: () => void;
  onWithdraw?: () => void;
  onRemove?: () => void;
}

function RewardItem({ reward, state, missing, isAdult, onOpen, onRedeem, onWithdraw, onRemove }: RewardItemProps) {
  return (
    <li className={`fh-wish is-${state}`}>
      <ButtonBase className="fh-wish-place" aria-label={`${reward.title}, ${starsLabel(reward.costPoints)}`} onClick={onOpen}>
        <i aria-hidden="true">{reward.icon}</i>
        <span className="fh-wish-board"><span><Stars value={reward.costPoints} /></span></span>
        <strong>{reward.title}</strong>
      </ButtonBase>
      {state === 'ready' && <Button variant="contained" startIcon={<CardGiftcardRounded />} aria-label={`${reward.title} ${isAdult ? 'einlösen' : 'anfragen'}`} onClick={onRedeem}>{isAdult ? 'Einlösen' : 'Anfragen'}</Button>}
      {state === 'requested' && <p>Angefragt <span aria-hidden="true">⏳</span></p>}
      {state === 'requested' && onWithdraw && <Button size="small" startIcon={<UndoRounded />} aria-label={`Anfrage für ${reward.title} zurückziehen`} onClick={onWithdraw}>Zurückziehen</Button>}
      {state === 'ready-other' && <p>Reicht schon</p>}
      {(state === 'next' || state === 'later') && <p>noch <Stars value={missing} /></p>}
      {onRemove && <IconButton color="error" className="fh-only-wide" aria-label={`${reward.title} aus dem Regal nehmen`} onClick={onRemove}><DeleteOutlineRounded /></IconButton>}
    </li>
  );
}

interface RewardShelfProps {
  view: RewardsView;
  onOpen: (reward: Reward) => void;
  onRedeem: (reward: Reward) => void;
  /** Nur für Kinder: eigene offene Anfrage zurückziehen. */
  onWithdraw?: (reward: Reward) => void;
  onRemove: (reward: Reward) => void;
  onCreate: () => void;
}

/** Alle Wünsche auf Brettern, nach Preis. */
export function RewardShelf({ view, onOpen, onRedeem, onWithdraw, onRemove, onCreate }: RewardShelfProps) {
  const { selected, rewards, next, isAdult } = view;
  const name = selected?.member.name;
  const points = selected?.points ?? 0;
  const affordable = rewards.filter(reward => reward.costPoints <= view.available).length;
  const summary = affordable > 0
    ? `${name} hat ${starsLabel(points)}, das reicht für ${affordable === 1 ? 'einen Wunsch' : `${affordable} Wünsche`}`
    : next && `${name} spart auf ${next.icon} ${next.title}`;
  return (
    <div className="fh-shelf-card">
      <PanelCard title="Wunschregal" icon={<CardGiftcardRounded />} action={selected && summary && <p>{summary}</p>}>
        {rewards.length ? (
          <ul className="fh-wish-shelf">
            {rewards.map(reward => (
              <RewardItem
                key={reward.id}
                reward={reward}
                state={view.stateOf(reward)}
                missing={reward.costPoints - view.available}
                isAdult={isAdult}
                onOpen={() => onOpen(reward)}
                onRedeem={() => onRedeem(reward)}
                onWithdraw={onWithdraw && (() => onWithdraw(reward))}
                onRemove={isAdult ? () => onRemove(reward) : undefined}
              />
            ))}
          </ul>
        ) : (
          <StatePanel
            emoji="🎁"
            title="Das Regal ist noch leer."
            description={isAdult ? 'Überlegt gemeinsam, worauf ihr euch freut, und stellt den ersten Wunsch ins Regal.' : 'Wünsche stellen die Eltern ins Regal. Erzähl ihnen, worauf du dich freust!'}
            action={isAdult && <Button variant="contained" startIcon={<AddRounded />} onClick={onCreate}>Erste Belohnung</Button>}
          />
        )}
      </PanelCard>
    </div>
  );
}
