import { ReplayRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useRef, useState } from 'react';
import { ConfirmDialog } from '../../../../components/organisms/ConfirmDialog';
import { eventKey } from '../career/careerStore';
import type { CareerControl } from '../career/useCareer';
import { CourseView, type Aid } from '../components/CourseView';
import { Earnings } from '../components/Earnings';
import { GolfResult } from '../components/GolfResult';
import { HoleStars } from '../components/HoleStars';
import { LegList } from '../components/LegList';
import { NextButton } from '../components/NextButton';
import type { Who } from '../golfer/looks';
import type { Setup } from '../model/legs';
import { legName, resultTitle, scoreText, standings, starsFor, totalText, type Result } from '../model/standings';
import { placeOf, playerOf } from '../play/referee';
import { SoloReferee } from '../play/soloReferee';
import type { Tally } from '../play/tally';

interface SoloRoundProps {
  me: { id: string; name: string };
  who: Who;
  setup: Setup;
  career: CareerControl;
  aid: Aid;
  /** Bestes Ergebnis bisher: Schläge oder Meter. */
  record: number | null;
  onFinished: (total: number) => void;
  onBack: () => void;
  onExit: () => void;
}

/** So lange gehört das Bild noch dem Jubel (ms). */
const JOY = 1400;

/** Allein über eine Bahn oder über alle, so oft du magst. Jedes Mal weht ein anderer Wind. */
export function SoloRound({ me, who, setup, career, aid, record, onFinished, onBack, onExit }: SoloRoundProps) {
  const [referee] = useState(() => new SoloReferee(playerOf(me.id, me.name, who, true, career.career?.worn), setup, record === null));
  const [id] = useState(eventKey);
  // Zählt jeden Wechsel mit, der Schiedsrichter selbst bleibt dasselbe Objekt
  const [place, setPlace] = useState(() => placeOf(referee));
  const [result, setResult] = useState<{ results: Result[]; best: number | null } | null>(null);
  const [asking, setAsking] = useState(false);
  const counted = useRef('');
  const { mode, legs, leg } = referee;

  const ended = (tally: Tally) => {
    // Baut sich die Bahn nach dem Ende neu auf, meldet sie sich noch einmal
    if (counted.current === placeOf(referee)) return;
    counted.current = placeOf(referee);
    const results = referee.card.map(([mine]) => mine);
    career.store?.report({ key: `${id}-${referee.game}-${leg}`, type: 'leg', hole: legs[leg].hole, mode, tally, ...results[leg] });
    if (referee.last) onFinished(standings(mode, referee.card)[0].total);
    window.setTimeout(() => setResult({ results, best: record }), JOY);
  };
  const move = (step: () => void) => () => { career.store?.read(); setResult(null); step(); setPlace(placeOf(referee)); };
  const back = () => {
    const [{ strokes, over }] = referee.lies;
    if ((leg === 0 && strokes === 0) || (referee.last && over)) onBack();
    else setAsking(true);
  };

  const card = () => {
    if (!result) return null;
    const { results, best } = result, now = results[leg], news = <Earnings news={career.news} />;
    if (!referee.last) {
      return (
        <GolfResult title={resultTitle(mode, legs[leg].hole, now)} detail={mode === 'near' ? legName(legs, leg) : scoreText(mode, [legs[leg].hole], [now])} actions={<NextButton label={`Weiter: ${legName(legs, leg + 1)}`} onNext={move(() => referee.advance())} />}>
          <HoleStars count={starsFor(mode, legs[leg].hole, now)} />
          {news}
        </GolfResult>
      );
    }
    const [{ total }] = standings(mode, results.map(entry => [entry])), several = legs.length > 1;
    return (
      <GolfResult title={!several ? resultTitle(mode, legs[0].hole, now) : mode === 'near' ? totalText(mode, total) : 'Einmal um die Insel!'} detail={several && mode === 'near' ? 'zusammen bis zur Fahne' : scoreText(mode, legs.map(({ hole }) => hole), results)} actions={<>
        <Button variant="contained" size="large" startIcon={<ReplayRounded />} onClick={move(() => referee.again())}>Nochmal</Button>
        <Button onClick={onBack}>Andere Bahn</Button>
        <Button onClick={onExit}>Andere Spiele</Button>
      </>}>
        {several ? <LegList mode={mode} legs={legs} results={results} /> : <HoleStars count={starsFor(mode, legs[0].hole, now)} />}
        {best !== null && <p>{total < best ? <strong>🏆 Neuer Rekord!</strong> : `Dein Rekord: ${totalText(mode, best)}`}</p>}
        {news}
      </GolfResult>
    );
  };

  return <>
    <CourseView key={legs[leg].hole} place={place} referee={referee} bag={career.store} aid={aid} onBack={back} onEnded={ended}>{card()}</CourseView>
    {asking && <ConfirmDialog eyebrow="Windinsel Golf" title="Runde beenden?" text="Der Ball bleibt dann nicht liegen." confirmLabel="Beenden" keepLabel="Weiterspielen" pending={false}
      onConfirm={onBack} onClose={() => setAsking(false)} />}
  </>;
}
