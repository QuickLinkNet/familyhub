import { CloseRounded } from '@mui/icons-material';
import { Button, IconButton, Skeleton } from '@mui/material';
import { useCallback, useState } from 'react';
import { AvatarStack } from '../../../components/atoms/AvatarStack';
import { ConfirmDialog } from '../../../components/organisms/ConfirmDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { onlineApi, type Room } from './onlineApi';
import { usePolling } from '../../../hooks/usePolling';

interface OpenRoomsProps {
  game: string;
  myId: string;
  onJoined: (code: string) => void;
}

const leaveText = (room: Room) => (room.status === 'playing' ? 'Das Spiel ist dann für alle vorbei.' : 'Du bist dann nicht mehr dabei.');

/** Offene Runden: mitspielen, in den Warteraum zurück oder weiterspielen. Eigene Runden kann man hier auch verlassen. */
export function OpenRooms({ game, myId, onJoined }: OpenRoomsProps) {
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState<Room | null>(null);

  const poll = useCallback(async () => {
    try {
      const next = await onlineApi.list(game);
      setRooms(current => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
      setError(null);
    } catch (cause) { setError(errorMessage(cause, 'Gerade keine Verbindung.')); }
  }, [game]);
  usePolling(poll, 2000);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try { await work(); } catch (cause) { setError(errorMessage(cause, 'Das hat nicht geklappt. Versuch es gleich noch einmal.')); }
    setBusy(false);
  };
  const join = (room: Room, mine: boolean) => {
    if (mine) onJoined(room.code);
    else void run(async () => onJoined((await onlineApi.join(room.code)).code));
  };
  const leave = (room: Room) => void run(async () => {
    await onlineApi.leave(room.code);
    setRooms(current => current?.filter(({ code }) => code !== room.code) ?? null);
    setLeaving(null);
  });

  return (
    <section className="fh-lobby-rooms" aria-labelledby="open-rooms">
      <h2 id="open-rooms">Offene Spiele</h2>
      {error && <p className="fh-lobby-error" role="alert">{error}</p>}
      {rooms === null && !error && <Skeleton variant="rounded" height={72} />}
      {rooms?.length === 0 && <p className="fh-lobby-hint">Gerade wartet niemand. Eröffne einfach ein Spiel!</p>}
      {rooms !== null && rooms.length > 0 && (
        <ul>
          {rooms.map(room => {
            const mine = room.players.some(player => player.id === myId);
            const full = room.players.length >= room.maxPlayers;
            const host = room.players.find(player => player.id === room.hostId)?.name ?? 'Jemand';
            const label = mine ? (room.status === 'waiting' ? 'Zum Warteraum' : 'Weiterspielen') : full ? 'Voll' : 'Mitspielen';
            return (
              <li key={room.code}>
                <AvatarStack people={room.players} />
                <p><strong>{room.players.map(player => player.name).join(', ')}</strong>
                  <small>{room.label}</small>
                  <small>{room.status === 'waiting' ? `${host} wartet` : 'Läuft gerade'} · {room.players.length} von {room.maxPlayers}</small></p>
                <Button variant="contained" disabled={busy || (!mine && full)} onClick={() => join(room, mine)}>{label}</Button>
                {mine && <IconButton aria-label="Spiel verlassen" onClick={() => setLeaving(room)}><CloseRounded /></IconButton>}
              </li>
            );
          })}
        </ul>
      )}
      {leaving && <ConfirmDialog eyebrow="Offenes Spiel" title="Spiel verlassen?" text={leaveText(leaving)} confirmLabel="Verlassen" keepLabel="Bleiben" pending={busy}
        onConfirm={() => leave(leaving)} onClose={() => setLeaving(null)} />}
    </section>
  );
}
