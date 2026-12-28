import { DoorSign, type DoorSignKind } from '../atoms/DoorSign';
import { LeafShadow } from '../atoms/LeafShadow';

interface FrontDoorProps {
  sign: DoorSignKind;
  label: string;
  /** Ohne Berührung ist die Tür nur Bild, etwa während sie aufgeht. */
  onTouch?: () => void;
  busy?: boolean;
}

/** Hauswand mit Tür, Licht im Spalt und Stufe. Ob sie aufgeht, entscheidet die Seite darum herum. */
export function FrontDoor({ sign, label, onTouch, busy = false }: FrontDoorProps) {
  const face = <>
    <span className="fh-fd-panel" />
    <span className="fh-fd-touch"><DoorSign kind={sign} /></span>
    <span className="fh-fd-word">{label}</span>
  </>;
  return (
    <div className="fh-fd-scene">
      <div className="fh-fd-wall" aria-hidden="true" />
      <LeafShadow />
      <div className="fh-fd-floor" aria-hidden="true" />
      <div className="fh-fd-stage">
        <i className="fh-fd-spill" aria-hidden="true" />
        <i className="fh-fd-niche" aria-hidden="true" />
        <i className="fh-fd-halo" aria-hidden="true" />
        <i className="fh-fd-inside" aria-hidden="true" />
        {onTouch
          ? <button type="button" className={`fh-fd-door${busy ? ' is-touched' : ''}`} aria-busy={busy} onClick={busy ? undefined : onTouch}>{face}</button>
          : <div className="fh-fd-door is-touched" aria-hidden="true">{face}</div>}
        <i className="fh-fd-step" aria-hidden="true" />
      </div>
    </div>
  );
}
