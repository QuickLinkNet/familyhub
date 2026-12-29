import { PlayArrowRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import type { ReactNode } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { Room, RoomPlayer } from './onlineApi';
import type { RoomControl } from './useRoom';

interface WaitingRoomProps<T> {
  room: Room<T>;
  control: RoomControl<T>;
  onLeave: () => void;
  /** Eigene Auswahl des Spiels, solange alle warten. */
  children?: ReactNode;
}

const Seat = ({ player }: { player: RoomPlayer }) => <li><MemberAvatar name={player.name} color={player.color} /><span>{player.name}</span></li>;

/** Warteraum für jedes Online-Spiel: Wer ist schon da? Wer eröffnet hat, startet. */
export function WaitingRoom<T>({ room, control, onLeave, children }: WaitingRoomProps<T>) {
  const { isHost, hostName, busy, start, leave } = control;
  const enough = room.players.length >= 2;
  const error = control.actionError ?? control.notice;
  return (
    <section className="fh-waiting-room" aria-label="Warteraum">
      <ul aria-label="Wer mitspielt" aria-live="polite">
        {room.players.map(player => <Seat key={player.id} player={player} />)}
        {room.players.length < room.maxPlayers && <li className="is-empty"><i aria-hidden="true">?</i><span>Platz frei</span></li>}
      </ul>
      {children}
      {!isHost ? <p className="fh-lobby-hint" role="status">{hostName} startet gleich …</p>
        : !enough && <p className="fh-lobby-hint">Die anderen öffnen das Spiel an ihrem Gerät und tippen auf „Mitspielen“.</p>}
      {error && <p className="fh-lobby-error" role="alert">{error}</p>}
      <div className="fh-lobby-buttons">
        {isHost && <Button variant="contained" size="large" startIcon={<PlayArrowRounded />} disabled={!enough || busy} onClick={start}>{enough ? 'Los geht’s' : 'Wartet auf andere …'}</Button>}
        <Button onClick={() => leave(onLeave)}>{isHost ? 'Spiel schließen' : 'Spiel verlassen'}</Button>
      </div>
    </section>
  );
}
