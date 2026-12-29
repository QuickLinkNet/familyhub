import { ReplayRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useRef, useState } from 'react';
import { ConfirmDialog } from '../../../../components/organisms/ConfirmDialog';
import { CourseView } from '../components/CourseView';
import { GolfResult } from '../components/GolfResult';
import { HoleStars } from '../components/HoleStars';
import type { Who } from '../golfer/looks';
import { nameOf, starsOf } from '../model/round';
import { scoreText, strokesText } from '../model/standings';
import type { Lie } from '../model/stroke';
import { SoloReferee } from '../play/soloReferee';

interface SoloRoundProps {
  me: { id: string; name: string };
  who: Who;
  /** Die wenigsten Schläge bisher. */
  record: number | null;
  onHoled: (strokes: number) => void;
  onBack: () => void;
  onExit: () => void;
}

/** So lange gehört das Bild noch dem Jubel (ms). */
const JOY = 1400;

/** Allein über die Bahn, so oft du magst. Jede Runde weht ein anderer Wind. */
export function SoloRound({ me, who, record, onHoled, onBack, onExit }: SoloRoundProps) {
  const [referee] = useState(() => new SoloReferee(me, who, record === null));
  const [result, setResult] = useState<{ lie: Lie; best: number | null } | null>(null);
  const [asking, setAsking] = useState(false);
  const counted = useRef(0);

  const ended = () => {
    // Baut sich die Bahn nach dem Ende neu auf, meldet sie sich noch einmal
    if (counted.current === referee.game) return;
    counted.current = referee.game;
    const [lie] = referee.lies;
    if (lie.holed) onHoled(lie.strokes);
    window.setTimeout(() => setResult({ lie, best: record }), JOY);
  };
  const back = () => {
    const [{ strokes, over }] = referee.lies;
    if (strokes === 0 || over) onBack();
    else setAsking(true);
  };
  const again = () => { setResult(null); referee.again(); };

  return <>
    <CourseView referee={referee} onBack={back} onEnded={ended}>
      {result && (
        <GolfResult title={nameOf(result.lie.strokes, result.lie.holed)} detail={scoreText(result.lie)} actions={<>
          <Button variant="contained" size="large" startIcon={<ReplayRounded />} onClick={again}>Nochmal</Button>
          <Button onClick={onBack}>Andere Figur</Button>
          <Button onClick={onExit}>Andere Spiele</Button>
        </>}>
          <HoleStars count={starsOf(result.lie.strokes, result.lie.holed)} />
          {result.best !== null && <p>{result.lie.holed && result.lie.strokes < result.best ? <strong>🏆 Neuer Rekord!</strong> : `Dein Rekord: ${strokesText(result.best)}`}</p>}
        </GolfResult>
      )}
    </CourseView>
    {asking && <ConfirmDialog eyebrow="Windinsel Golf" title="Runde beenden?" text="Der Ball bleibt dann nicht liegen." confirmLabel="Beenden" keepLabel="Weiterspielen" pending={false}
      onConfirm={onBack} onClose={() => setAsking(false)} />}
  </>;
}
