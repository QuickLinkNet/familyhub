import { ChoiceChips } from '../../../../components/molecules/ChoiceChips';
import ballonkueste from '../assets/bahn-ballonkueste.webp';
import muehlenbucht from '../assets/bahn-muehlenbucht.webp';
import riesenmuehle from '../assets/bahn-riesenmuehle.webp';
import type { HoleId } from '../model/hole';
import { HOLE_IDS, holeOf } from '../model/holes';
import type { Mode, Setup } from '../model/legs';

const PICTURES: Record<HoleId, string> = { riesenmuehle, ballonkueste, muehlenbucht };
const MODES: Record<Mode, { label: string; hint: string }> = {
  stroke: { label: 'Ganze Bahn', hint: 'Vom Abschlag bis ins Loch. Die wenigsten Schläge gewinnen.' },
  near: { label: 'Nah ran', hint: 'Ein Schlag je Ball, drei Bälle. Wer am nächsten an der Fahne liegt, gewinnt.' }
};

/** Was wird gespielt, und auf welcher Bahn? */
export function SetupPicker({ setup, onPick }: { setup: Setup; onPick: (setup: Setup) => void }) {
  const { mode, holes } = setup;
  const tile = (key: string, picks: HoleId[], pictures: HoleId[], name: string, hint: string) => (
    <label key={key}>
      <input type="radio" name="golf-hole" checked={holes.join() === picks.join()} onChange={() => onPick({ mode, holes: picks })} />
      <span className="golf-hole-art" aria-hidden="true">{pictures.map(id => <img key={id} src={PICTURES[id]} alt="" />)}</span>
      <strong>{name}</strong>
      <small>{hint}</small>
    </label>
  );
  return (
    <>
      <section className="golf-setup" aria-labelledby="golf-mode">
        <h2 id="golf-mode">Was wird gespielt?</h2>
        <ChoiceChips label="Spielart" options={(Object.keys(MODES) as Mode[]).map(value => ({ value, label: MODES[value].label }))} value={mode} onChange={next => onPick({ mode: next, holes })} />
        <p className="fh-lobby-hint">{MODES[mode].hint}</p>
      </section>
      <fieldset className="golf-holes">
        <legend>Auf welcher Bahn?</legend>
        <div>
          {HOLE_IDS.map(id => { const { number, name, par } = holeOf(id); return tile(id, [id], [id], name, `Bahn ${number} · Par ${par}`); })}
          {tile('all', HOLE_IDS, HOLE_IDS, 'Alle drei', 'Einmal um die Insel')}
        </div>
        {holes.length === 1 && <p className="fh-lobby-hint">{holeOf(holes[0]).hint}.</p>}
      </fieldset>
    </>
  );
}
