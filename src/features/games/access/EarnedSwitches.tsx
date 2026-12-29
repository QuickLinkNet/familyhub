import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { errorMessage } from '../../../utils/errorMessage';
import { earnedGameNames, earnedGames } from './earnedGames';
import { useMemberUnlocks, useSetMemberUnlock } from './useGameAccess';

/** Eltern schalten einem Kind Spiele frei, die es sich verdient hat. Der Schalter wirkt sofort. */
export function EarnedSwitches({ member }: { member: { id: string; name: string } }) {
  const unlocks = useMemberUnlocks(member.id);
  const change = useSetMemberUnlock(member.id);
  const failed = change.error ?? unlocks.error;
  return <>
    {unlocks.data && earnedGameNames.map(game => {
      const unlocked = unlocks.data.includes(game);
      return <SwitchRow key={game} title={`${earnedGames[game].symbol} ${earnedGames[game].title}`} note={unlocked ? `${member.name} darf spielen.` : 'Gesperrt, bis es verdient ist.'}
        checked={unlocked} disabled={change.isPending} onChange={next => change.mutate({ game, unlocked: next })} />;
    })}
    {failed && <p className="fh-form-hint" role="alert">{errorMessage(failed, 'Die Freischaltung ist gerade nicht erreichbar.')}</p>}
  </>;
}
