import { AddRounded } from '@mui/icons-material';
import { Button, Drawer, Portal, Skeleton, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { WeekSwitcher } from '../../../components/molecules/WeekSwitcher';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { useCardDrag } from '../../../hooks/useCardDrag';
import { useCreateParam } from '../../../hooks/useCreateParam';
import { weekRange } from '../../../utils/weeks';
import { BoardSideSwitch } from '../components/BoardSideSwitch';
import { BoardEmpty } from '../components/BoardEmpty';
import { BoardSurface } from '../components/BoardSurface';
import { CardDialog, type CardJob } from '../components/CardDialog';
import { CardStrip } from '../components/CardStrip';
import { CardTray } from '../components/CardTray';
import { KidFilter } from '../components/KidFilter';
import { KidPanel } from '../components/KidPanel';
import { MagnetDialog } from '../components/MagnetDialog';
import { isRuleGroup } from '../constants/cardGroups';
import { useBoardView } from '../hooks/useBoardView';
import type { BoardCard, CardDraft } from '../types/board';

/** „Unsere Tafel“: ersetzt die Magnettafel am Kühlschrank (Spec 23 §12). */
export function BoardPage() {
  const { breakpoints } = useTheme();
  const phone = !useMediaQuery(breakpoints.up('md'));
  const roomy = useMediaQuery(breakpoints.up('xl'));
  const view = useBoardView({ phone });
  const { week, isAdult, kids, ownKid } = view;
  const [job, setJob] = useState<CardJob | null>(null);
  const [trayOpen, setTrayOpen] = useState(false);
  const [magnetOf, setMagnetOf] = useState<string | null>(null);
  const pin = (cards: CardDraft[]) => { setTrayOpen(false); setJob({ kind: 'pin', cards }); };
  const edit = (card: BoardCard) => { setTrayOpen(false); setJob({ kind: 'edit', card }); };
  const { drag, handlers } = useCardDrag<CardDraft>(card => pin([card]));
  const canPin = isAdult && kids.length > 0;
  const openTray = () => (roomy ? setJob({ kind: 'own' }) : setTrayOpen(true));
  useCreateParam(canPin, openTray);

  const magnetKid = kids.find(kid => kid.id === magnetOf);
  const filter = kids.length > 1 && <KidFilter kids={kids} value={view.kid} onChange={view.setKid} ownId={ownKid?.id} />;
  const tray = week && canPin && <CardTray week={week} onPick={pin} onEdit={edit} onOwnCard={() => { setTrayOpen(false); setJob({ kind: 'own' }); }} dragHandlers={roomy ? handlers : undefined} onClose={roomy ? undefined : () => setTrayOpen(false)} />;

  return (
    <div className="fh-board-page">
      <PageHeading
        eyebrow={week ? `Woche ${weekRange(week.weekStart)}` : 'Wochentafel'}
        eyebrowMobile={week && weekRange(week.weekStart, true)}
        title={view.own ? 'Meine' : 'Unsere'}
        accent="Tafel"
        toolbar={<>
          {isAdult && <BoardSideSwitch />}
          {!phone && filter}
          {week && <WeekSwitcher weekStart={week.weekStart} today={week.today} onChange={view.setDay} />}
        </>}
        actions={<>
          {canPin && !roomy && !phone && <Button variant="contained" startIcon={<AddRounded />} onClick={openTray}>Karte anheften</Button>}
        </>}
      />
      {phone && filter}
      {view.query.isError && !week && <LoadErrorPanel description="Die Tafel konnte nicht geladen werden." onRetry={() => void view.query.refetch()} />}
      {view.query.isLoading && <div className="fh-board-layout" aria-label="Tafel wird geladen"><Skeleton variant="rounded" height={560} /></div>}
      {week && (
        <div className={`fh-board-layout${roomy && (tray || ownKid) ? ' has-side' : ''}`}>
          <BoardSurface
            view={view}
            phone={phone}
            onEdit={isAdult ? edit : undefined}
            onMagnet={kid => setMagnetOf(kid.id)}
            dropInto={drag ? (isRuleGroup(drag.item.group) ? 'rules' : 'tasks') : null}
            empty={<BoardEmpty view={view} onPick={canPin ? pin : undefined} onOpenTray={roomy ? undefined : openTray} />}
          />
          {roomy && tray}
          {roomy && ownKid && !isAdult && <KidPanel kid={ownKid} kids={kids} goal={view.goalOf(ownKid.id)} onShape={shape => view.setShape(ownKid, shape)} />}
        </div>
      )}
      {canPin && phone && !view.isEmpty && <Button className="fh-board-add" variant="outlined" startIcon={<AddRounded />} onClick={openTray}>Karte anheften</Button>}
      {!roomy && <Drawer anchor={phone ? 'bottom' : 'right'} open={trayOpen} onClose={() => setTrayOpen(false)} slotProps={{ paper: { className: 'fh-tray-drawer', role: 'dialog', 'aria-label': 'Kartenkasten' } }}>{tray}</Drawer>}
      {job && (
        <CardDialog
          job={job}
          kids={kids}
          onClose={() => setJob(null)}
          onDone={message => { setJob(null); view.setDay(''); view.feedback.show(message); }}
          onTakeDown={card => { setJob(null); view.takeDown.request(card); }}
        />
      )}
      {magnetKid && <MagnetDialog kid={magnetKid} kids={kids} onChange={shape => view.setShape(magnetKid, shape)} onClose={() => setMagnetOf(null)} />}
      {drag && <Portal><div className={`fh-card-ghost${drag.over ? ' is-over' : ''}`} style={{ left: drag.x, top: drag.y }} aria-hidden="true"><CardStrip card={drag.item} showStars /></div></Portal>}
    </div>
  );
}
