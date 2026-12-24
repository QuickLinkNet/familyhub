import { useEffect, useRef, useState } from 'react';
import type { RunAction } from '../../../hooks/useActionFeedback';
import { useRedeemReward, useRequestReward } from '../../rewards/hooks/useRewards';
import type { Reward } from '../../rewards/types/reward';
import type { BoardKid } from '../types/board';

/** `markId` nennt den Magneten, der das Ziel erreicht hat. Ohne ihn wurde der Dialog am Namensschild geöffnet. */
interface GoalMoment { markId?: string; kid: BoardKid; wish: Reward }

interface GoalMomentOptions {
  isAdult: boolean;
  /** Speichert den letzten Magneten, vorher reichen die Sterne beim Server nicht. */
  settle: () => Promise<void>;
  run: RunAction;
}

/** Erst fällt der Magnet, dann kommt der Dialog. */
const suspenseMs = 900;

/** „Ziel erreicht“: merkt sich den Moment und löst den Wunsch ein oder fragt ihn an. */
export function useGoalMoment({ isAdult, settle, run }: GoalMomentOptions) {
  const [moment, setMoment] = useState<GoalMoment | null>(null);
  const timer = useRef(0);
  const redeem = useRedeemReward();
  const ask = useRequestReward();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const accept = async () => {
    if (!moment) return;
    const { kid, wish } = moment;
    await run(async () => {
      await settle();
      return isAdult ? redeem.mutateAsync({ id: wish.id, memberId: kid.id }) : ask.mutateAsync(wish.id);
    }, isAdult
      ? { success: `„${wish.title}“ für ${kid.name} ist eingelöst. Viel Spaß!`, failure: 'Der Wunsch konnte nicht eingelöst werden.' }
      : { success: `„${wish.title}“ ist angefragt. Deine Eltern schauen bald drauf.`, failure: 'Der Wunsch konnte nicht angefragt werden.' });
    setMoment(null);
  };

  return {
    moment,
    busy: redeem.isPending || ask.isPending,
    celebrate: (next: GoalMoment) => { timer.current = window.setTimeout(() => setMoment(next), suspenseMs); },
    open: setMoment,
    accept,
    close: () => setMoment(null),
  };
}
