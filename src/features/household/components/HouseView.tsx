import { Box, Skeleton } from '@mui/material';
import { ProgressRing } from '../../../components/atoms/ProgressRing';
import type { HouseholdView } from '../hooks/useHouseholdView';
import { RoomTile } from './RoomTile';

const roofPath = 'M14 150Q0 150 8 139L218 14q22-13 44 0L472 139q8 11-6 11z';

/** Das Haus: sechs Zimmer für sechs Bereiche, im Dach der Fortschritt. */
export function HouseView({ view }: { view: HouseholdView }) {
  if (view.isLoading) return <Skeleton variant="rounded" className="fh-house" aria-label="Haus wird geladen" />;
  const planned = view.rooms.some(room => room.status !== 'empty');
  const finished = planned ? view.rooms.filter(room => room.dueCount === 0).length : 0;
  const caption = !planned ? 'Noch nichts geplant' : finished === view.rooms.length ? 'Alles frisch!' : 'Bereiche fertig';
  return (
    <Box className="fh-house" role="group" aria-label="Bereiche im Haus">
      <div className="fh-house-roof">
        <svg viewBox="0 0 480 150" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="fh-roof-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" /><stop offset="1" /></linearGradient>
            <pattern id="fh-roof-tiles" width="26" height="18" patternUnits="userSpaceOnUse"><path d="M0 0q0 13 13 13T26 0" /></pattern>
          </defs>
          <path className="is-chimney" d="M356 18h40v78h-40z" />
          <path className="is-chimney-top" d="M350 12h52v12h-52z" />
          <path d={roofPath} fill="url(#fh-roof-light)" />
          <path d={roofPath} fill="url(#fh-roof-tiles)" />
        </svg>
        <div>
          <ProgressRing completed={finished} total={view.rooms.length} size={64} keepNumber label={`${finished} von ${view.rooms.length} Bereichen fertig`} />
          <span>{caption}</span>
        </div>
      </div>
      <div className="fh-house-rooms">
        {view.rooms.map(room => <RoomTile key={room.category} room={room} selected={view.room === room.category} onToggle={() => view.toggleRoom(room.category)} />)}
      </div>
      <div className="fh-house-grass" />
    </Box>
  );
}
