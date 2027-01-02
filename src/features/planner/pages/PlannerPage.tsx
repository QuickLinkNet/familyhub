import { AddRounded } from '@mui/icons-material';
import { Button, Drawer, Portal, Skeleton, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { WeekSwitcher } from '../../../components/molecules/WeekSwitcher';
import { useCardDrag, type CardDrag } from '../../../hooks/useCardDrag';
import { useCreateParam } from '../../../hooks/useCreateParam';
import { weekDays, weekRange } from '../../../utils/weeks';
import { BoardSideSwitch } from '../../board/components/BoardSideSwitch';
import { DaySheet } from '../components/DaySheet';
import { ItemPeek } from '../components/ItemPeek';
import { MagnetSheet, type MagnetJob } from '../components/MagnetSheet';
import { MagnetTile } from '../components/MagnetTile';
import { PlaceSheet, type PlaceJob } from '../components/PlaceSheet';
import { fieldCell, PlannerGrid } from '../components/PlannerGrid';
import { PlannerPhone } from '../components/PlannerPhone';
import { PlannerToasts } from '../components/PlannerToasts';
import { PlannerTray } from '../components/PlannerTray';
import { useRemoveOwnMagnet } from '../hooks/usePlanner';
import { usePlannerView } from '../hooks/usePlannerView';
import type { PlannerCell, PlannerItem, PlannerPerson, TrayMagnet } from '../types/planner';
import { itemFace } from '../utils/guessMagnet';

/** Gezogen wird ein Magnet aus dem Kasten oder einer, der schon hängt. */
type Dragged = { magnet: TrayMagnet } | { item: PlannerItem };
type Sheet = { kind: 'magnet'; job: MagnetJob } | { kind: 'place'; job: PlaceJob } | { kind: 'day'; date: string } | { kind: 'peek'; item: PlannerItem };

/** „Unsere Woche“: der magnetische Wochenplaner, zweite Seite der Tafel (Spec 33). */
export function PlannerPage() {
  const { breakpoints } = useTheme();
  const phone = !useMediaQuery(breakpoints.up('md'));
  const roomy = useMediaQuery(breakpoints.up('xl'));
  // Mit dem Finger scrollt das Raster, umgehängt wird dort über das Blatt.
  const mouse = useMediaQuery('(pointer: fine)');
  const view = usePlannerView();
  const { week, moves, feedback } = view;
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [target, setTarget] = useState<PlannerCell | null>(null);
  const [trayOpen, setTrayOpen] = useState(false);
  const removeOwn = useRemoveOwnMagnet();

  const closeTray = () => { setTrayOpen(false); setTarget(null); };
  const openTray = (cell: PlannerCell | null = null) => { setSheet(null); setTarget(cell); if (!roomy) setTrayOpen(true); };
  const cellOrToday = (): PlannerCell => target ?? { date: week && weekDays(week.weekStart).includes(week.today) ? week.today : week?.weekStart ?? '', part: null };
  const pick = (magnet: TrayMagnet) => {
    const cell = cellOrToday();
    closeTray();
    setSheet(magnet.place ? { kind: 'place', job: { person: null, date: cell.date, place: magnet.place } } : { kind: 'magnet', job: { kind: 'pin', magnet, cell } });
  };
  const own = () => { const cell = cellOrToday(); closeTray(); setSheet({ kind: 'magnet', job: { kind: 'own', cell } }); };
  const open = async (shown: PlannerItem) => {
    const item = await view.settled(shown);
    if (item) setSheet(item.editable ? { kind: 'magnet', job: { kind: 'edit', item } } : { kind: 'peek', item });
  };
  const place = (person: PlannerPerson | null, date: string) => setSheet({ kind: 'place', job: { person, date } });
  const done = (message: string) => { setSheet(null); feedback.show(message); };

  const { drag, handlers } = useCardDrag<Dragged>((dragged, field) => {
    const cell = fieldCell(field);
    setTarget(null);
    if ('item' in dragged) moves.move(dragged.item, cell);
    else if (dragged.magnet.place) setSheet({ kind: 'place', job: { person: null, date: cell.date, place: dragged.magnet.place } });
    else moves.pin(dragged.magnet, cell);
  });
  const gridDrag: CardDrag<PlannerItem | null> | null = drag && { ...drag, item: 'item' in drag.item ? drag.item.item : null };
  useCreateParam(Boolean(week), () => openTray());

  const tray = week && (
    <PlannerTray
      own={week.ownMagnets}
      target={target}
      onPick={pick}
      onOwn={own}
      onRemoveOwn={magnet => magnet.id && void feedback.run(() => removeOwn.mutateAsync(magnet.id!), { success: `„${magnet.title}“ ist aussortiert.`, failure: 'Der Magnet konnte nicht aussortiert werden.' })}
      dragHandlers={roomy ? magnet => handlers({ magnet }) : undefined}
      onClose={roomy ? undefined : closeTray}
    />
  );
  const actions = { freshId: moves.freshId, onOpen: (item: PlannerItem) => void open(item), onAdd: openTray, onPlace: place };

  return (
    <div className="fh-board-page">
      <PageHeading
        eyebrow={week ? `Tafel · ${weekRange(week.weekStart)}` : 'Tafel'}
        eyebrowMobile={week && weekRange(week.weekStart, true)}
        title="Unsere"
        accent="Woche"
        toolbar={<><BoardSideSwitch />{week && <WeekSwitcher weekStart={week.weekStart} today={week.today} ahead onChange={view.setStart} />}</>}
        actions={!roomy && !phone && <Button variant="contained" startIcon={<AddRounded />} onClick={() => openTray()}>Magnet anheften</Button>}
      />
      {view.query.isError && !week && <LoadErrorPanel description="Der Wochenplaner konnte nicht geladen werden." onRetry={() => void view.query.refetch()} />}
      {view.query.isLoading && <Skeleton variant="rounded" height={560} aria-label="Wochenplaner wird geladen" />}
      {week && phone && <PlannerPhone week={week} weather={view.weather} {...actions} />}
      {week && !phone && (
        <div className={`fh-board-layout${roomy ? ' has-side' : ''}`}>
          <section className="fh-glass fh-planner" aria-label="Wochenplaner">
            <PlannerGrid week={week} weather={view.weather} {...actions} onDay={date => setSheet({ kind: 'day', date })} drag={gridDrag} dragHandlers={mouse ? item => handlers({ item }) : undefined} target={target} />
          </section>
          {roomy && tray}
        </div>
      )}
      {!roomy && <Drawer anchor={phone ? 'bottom' : 'right'} open={trayOpen} onClose={closeTray} slotProps={{ paper: { className: 'fh-tray-drawer', role: 'dialog', 'aria-label': 'Magnete' } }}>{tray}</Drawer>}
      {week && sheet?.kind === 'day' && <DaySheet week={week} date={sheet.date} onOpen={actions.onOpen} onAdd={openTray} onPlace={place} onClose={() => setSheet(null)} />}
      {week && sheet?.kind === 'peek' && <ItemPeek item={sheet.item} people={week.people} onClose={() => setSheet(null)} />}
      {week && sheet?.kind === 'place' && <PlaceSheet job={sheet.job} people={week.people} known={week.places} onDone={done} onClose={() => setSheet(null)} />}
      {week && sheet?.kind === 'magnet' && <MagnetSheet job={sheet.job} people={week.people} days={weekDays(week.weekStart)} onRemove={(item, always) => { setSheet(null); moves.remove(item, always); }} onDone={done} onClose={() => setSheet(null)} />}
      <PlannerToasts view={view} />
      {drag && <Portal><div className={`fh-tile-ghost${drag.over ? ' is-over' : ''}`} style={{ left: drag.x, top: drag.y }} aria-hidden="true"><MagnetTile face={'item' in drag.item ? itemFace(drag.item.item) : drag.item.magnet} /></div></Portal>}
    </div>
  );
}
