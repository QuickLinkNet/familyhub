import type { CSSProperties } from 'react';
import { EmojiEventsRounded } from '@mui/icons-material';
import { numberSizes, sizeNames, totalPoints, type NumberSave, type NumberSize } from './numberMatch';

const labels: Record<NumberSize, { name: string; text: string }> = {
  small: { name: 'Klein', text: 'Zahlen bis 5, nur gleiche Paare' },
  medium: { name: 'Mittel', text: 'Zahlen bis 9, auch Zehnerpaare' },
  large: { name: 'Groß', text: 'Neun Spalten für Zahlenprofis' }
};

/** Die drei Felder zur Auswahl, jedes mit eigenem Spielstand und Rekord. */
export function NumberSizes({ save, onChoose }: { save: NumberSave; onChoose: (size: NumberSize) => void }) {
  return <div className="number-sizes">
    {sizeNames.map(size => {
      const { columns, rows } = numberSizes[size];
      const { name, text } = labels[size];
      const game = save.games[size];
      return <button key={size} type="button" className="arc-icon number-size" aria-current={save.size === size ? 'step' : undefined} onClick={() => onChoose(size)}>
        <span className="number-size-grid" style={{ '--columns': columns } as CSSProperties} aria-hidden="true">
          {Array.from({ length: columns * rows }, (_, cell) => <i key={cell} />)}
        </span>
        <span className="number-size-text">
          <strong>{name}</strong>
          <span>{text}</span>
          {game && <small>Weiter in Runde {game.round} mit {totalPoints(game)} Punkten</small>}
        </span>
        {save.best[size] > 0 && <span className="number-size-best"><EmojiEventsRounded aria-hidden="true" /><span className="arc-sr">Rekord </span>{save.best[size]}</span>}
      </button>;
    })}
  </div>;
}
