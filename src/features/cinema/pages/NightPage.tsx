import { CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { errorMessage } from '../../../utils/errorMessage';
import { CurtainStage } from '../components/CurtainStage';
import { MatchScene } from '../components/MatchScene';
import { NightStart } from '../components/NightStart';
import { SwipeDeck } from '../components/SwipeDeck';
import { useCinemaNight, useNightActions } from '../hooks/useCinemaNight';
import { useCinemaRoom } from '../hooks/useCinemaRoom';

/** Kinoabend: auswählen, wischen, Treffer. Beide Geräte zeigen dieselbe Runde. */
export function NightPage() {
  const navigate = useNavigate();
  const { titles, run } = useCinemaRoom();
  const { data: night, isLoading, isError, refetch } = useCinemaNight();
  const { start, close, vote } = useNightActions();
  const leave = () => navigate('/cinema');
  const stop = async () => { if (await run(() => close.mutateAsync(), { failure: 'Der Kinoabend konnte nicht beendet werden.' })) leave(); };
  const found = titles.find(title => title.id === (night?.matchId ?? night?.suggestionId));
  // „Noch mal“ lässt den Treffer weg, sonst käme er gleich wieder.
  const again = () => {
    if (!night || !found) return;
    const { kind, maxMinutes, subscriptionOnly } = night;
    void run(() => start.mutateAsync({ kind, maxMinutes, subscriptionOnly, skip: [found.id] }), { failure: 'Mehr passende Titel stehen gerade nicht auf eurer Liste.' });
  };
  return (
    <CurtainStage label="Kinoabend" onClose={leave} open={Boolean(found)}>
      {isLoading && <CircularProgress color="inherit" aria-label="Kinoabend wird geladen" />}
      {isError && !night && <div className="fh-night-start"><h2>Die Tür klemmt.</h2><button type="button" className="fh-stage-link" onClick={() => void refetch()}>Noch einmal versuchen</button></div>}
      {night === null && <NightStart pending={start.isPending} error={start.error && errorMessage(start.error, 'Der Kinoabend konnte nicht starten.')} onStart={filter => start.mutate(filter)} />}
      {night && (found
        ? <MatchScene key={found.id} title={found} suggested={!night.matchId} onAgain={again} />
        : <SwipeDeck key={night.id} night={night} onVote={(titleId, wants) => vote.mutate({ nightId: night.id, titleId, wants })} onStop={() => void stop()} />)}
    </CurtainStage>
  );
}
