import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { useBoardSide, type BoardSide } from '../hooks/useBoardSide';

/** Umschalter zwischen der Aufgabentafel und dem Wochenplaner. */
export function BoardSideSwitch() {
  const { side, setSide } = useBoardSide();
  return (
    <ChoiceChips<BoardSide>
      className="fh-side-switch"
      label="Seite der Tafel"
      value={side}
      onChange={setSide}
      options={[
        { value: 'aufgaben', label: 'Aufgaben', icon: <span aria-hidden="true">⭐</span> },
        { value: 'woche', label: 'Woche', icon: <span aria-hidden="true">🧲</span> },
      ]}
    />
  );
}
