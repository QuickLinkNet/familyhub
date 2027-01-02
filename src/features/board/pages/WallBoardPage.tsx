import { weekRange } from '../../../utils/weeks';
import { BoardEmpty } from '../components/BoardEmpty';
import { BoardSurface } from '../components/BoardSurface';
import { KidFilter } from '../components/KidFilter';
import { WallBoardFrame } from '../components/WallBoardFrame';
import { useBoardView } from '../hooks/useBoardView';

/** Tafel für den Wandbildschirm: ohne Menü und Kasten, vertrauliche Karten lässt der Server weg. */
export function WallBoardPage() {
  const view = useBoardView({ wall: true });
  const { week, kids, query } = view;
  return (
    <WallBoardFrame
      eyebrow={week ? `Woche ${weekRange(week.weekStart)}` : 'Wochentafel'}
      accent="Tafel"
      tools={kids.length > 1 && <KidFilter kids={kids} value={view.kid} onChange={view.setKid} />}
      query={query}
      hasData={Boolean(week)}
    >
      {week && <BoardSurface view={view} empty={<BoardEmpty view={view} />} />}
    </WallBoardFrame>
  );
}
