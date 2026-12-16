import { CheckRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import type { Room } from '../utils/rooms';
import { RoomArt } from './RoomArt';

/** Ein Zimmer im Haus. Antippen zeigt nur die Aufgaben aus diesem Bereich. */
export function RoomTile({ room, selected, onToggle }: { room: Room; selected: boolean; onToggle: () => void }) {
  const tasks = room.dueCount ? `, ${room.dueCount} ${room.dueCount === 1 ? 'Aufgabe' : 'Aufgaben'}` : '';
  return (
    <ButtonBase
      className={`fh-room is-${room.status}${selected ? ' is-selected' : ''}`}
      aria-pressed={selected}
      aria-label={`${room.label}: ${room.text}${tasks}`}
      onClick={onToggle}
    >
      <span className="fh-room-head">
        <strong>{room.label}</strong>
        <span>{room.status === 'ok' ? <CheckRounded /> : room.status !== 'empty' && <i />}{room.text}</span>
      </span>
      <RoomArt category={room.category} />
    </ButtonBase>
  );
}
