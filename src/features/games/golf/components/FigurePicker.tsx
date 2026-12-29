import { FACES } from '../golfer/faces';
import { LOOKS, WHOS, type Who } from '../golfer/looks';

/** Mit welcher Figur gehst du auf die Bahn? */
export function FigurePicker({ who, onPick }: { who: Who; onPick: (who: Who) => void }) {
  return (
    <fieldset className="golf-figures">
      <legend>Wer schlägt für dich?</legend>
      <div>
        {WHOS.map(name => (
          <label key={name}>
            <input type="radio" name="golf-figure" checked={who === name} onChange={() => onPick(name)} />
            <img src={FACES[name]} alt="" />
            <span>{LOOKS[name].name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
