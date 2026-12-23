import { ArrowBackRounded, LockRounded, ReplayRounded } from '@mui/icons-material';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { BalloonGame } from './balloons/BalloonGame';
import { QuatschGame } from './quatsch/QuatschGame';
import { safariAssets } from './safariData';
import { useSafariProgress } from './useSafariProgress';

export function FunGamePage({ demo = false }: { demo?: boolean }) {
  const { game } = useParams();
  const [search] = useSearchParams();
  const valid = game === 'balloons';
  const { progress, loading, error, retry } = useSafariProgress(valid && !demo);
  const library = demo ? '/games/library-demo' : '/games';
  const gamePath = demo ? '/games/safari-demo/play/balloons' : '/games/play/balloons';

  if (!valid) return <Link to={library}>Zurück zu den Spielen</Link>;
  if (demo || progress.unlockedGames.includes('balloons')) {
    return search.get('modus') === 'jagd'
      ? <BalloonGame backTo={gamePath} />
      : <QuatschGame backTo={library} huntTo={`${gamePath}?modus=jagd`} />;
  }

  return <div className="fh-balloon-world">
    <div className="fh-balloon-scene" style={{ backgroundImage: `url("${safariAssets}zebra.webp")` }} aria-hidden="true" />
    <header className="fh-balloon-header">
      <Link className="fh-balloon-control" to={library} aria-label="Zurück"><ArrowBackRounded /></Link>
      <h1>Ballon-Spaß</h1>
    </header>
    <div className="fh-balloon-arena">
      <section className="fh-balloon-panel" aria-live="polite">
        {loading ? <p>Spielstand wird geladen …</p> : error ? <>
          <h2>Spielstand fehlt gerade</h2>
          <button className="fh-balloon-action" type="button" onClick={() => void retry()}><ReplayRounded /> Erneut laden</button>
        </> : <>
          <LockRounded aria-hidden="true" />
          <h2>Dir fehlen noch Safari-Sterne</h2>
          <p>Mit sechs Sternen öffnet die Werkstatt.</p>
          <Link className="fh-balloon-action" to="/games/safari">Zur Zahlen-Safari</Link>
        </>}
      </section>
    </div>
  </div>;
}
