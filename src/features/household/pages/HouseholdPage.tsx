import { AddRounded } from '@mui/icons-material';
import { Box, Button } from '@mui/material';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { PersonFilter } from '../../../components/molecules/PersonFilter';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { useHotkey } from '../../../hooks/useHotkey';
import { formatDay, shortDay, shortWeekday } from '../../../utils/dates';
import { ChoreDetail } from '../components/ChoreDetail';
import { ChoreForm } from '../components/ChoreForm';
import { ChoreList } from '../components/ChoreList';
import { RecentDoneCard, WorkShareCard } from '../components/HouseholdCards';
import { HouseholdToasts } from '../components/HouseholdToasts';
import { HouseView } from '../components/HouseView';
import { useHouseholdActions } from '../hooks/useHouseholdActions';
import { useHouseholdView } from '../hooks/useHouseholdView';
import type { HouseholdChore } from '../types/household';

export function HouseholdPage() {
  const actions = useHouseholdActions();
  const view = useHouseholdView(actions);
  const [params, setParams] = useSearchParams();
  const [detail, setDetail] = useState<HouseholdChore | null>(null);
  const [form, setForm] = useState<{ chore: HouseholdChore | null } | null>(null);
  const ready = !view.isLoading && !view.isError;
  const isEmpty = ready && view.chores.length === 0;
  const showCounts = ready && !isEmpty;
  const dueCount = view.dueFor('');

  const openForm = (chore: HouseholdChore | null = null) => { setDetail(null); setForm({ chore }); };
  const complete = (chore: HouseholdChore) => { setDetail(null); actions.completing.request(chore); };
  const remove = (chore: HouseholdChore) => { setDetail(null); setForm(null); actions.deleting.request(chore); };
  useHotkey('n', () => openForm(), ready && view.isAdult && !form && !detail);

  const createRequested = ready && params.get('create') === '1';
  useEffect(() => {
    if (!createRequested) return;
    if (view.isAdult) setForm({ chore: null });
    setParams({}, { replace: true });
  }, [createRequested, setParams, view.isAdult]);

  return (
    <Box className="fh-household">
      <PageHeading
        eyebrow={`Haushalt · ${formatDay(view.today, { weekday: 'long', day: 'numeric', month: 'long' })}${showCounts ? ` · ${dueCount} heute dran` : ''}`}
        eyebrowMobile={`Haushalt · ${shortWeekday(view.today)} ${shortDay(view.today)}${showCounts ? ` · ${dueCount} dran` : ''}`}
        title="Was braucht unser"
        accent="Zuhause?"
        actions={view.isAdult && <Button className="fh-only-wide" variant="contained" startIcon={<AddRounded />} onClick={() => openForm()}>Aufgabe planen</Button>}
      />
      <PersonFilter label="Person wählen" people={view.members} value={view.person} onChange={view.setPerson} currentUserId={view.user?.id} countFor={showCounts ? view.dueFor : undefined} />
      {view.isError ? <LoadErrorPanel description="Der Haushaltsplan konnte nicht geladen werden." onRetry={() => void view.refetch()} /> : (
        <Box className={`fh-household-layout${isEmpty ? ' is-empty' : ''}`}>
          <HouseView view={view} />
          {isEmpty ? (
            <Box className="fh-glass">
              <StatePanel
                emoji="🏡"
                title="Der Haushaltsplan ist noch leer."
                description={view.isAdult ? 'Plant wiederkehrende Handgriffe einmal und verteilt sie fair auf die Familie.' : 'Aufgaben im Haushalt legen die Eltern an.'}
                action={view.isAdult && <Button variant="contained" startIcon={<AddRounded />} onClick={() => openForm()}>Erste Aufgabe anlegen</Button>}
              />
            </Box>
          ) : <ChoreList view={view} onOpen={setDetail} onComplete={complete} onEdit={openForm} onDelete={remove} />}
          {showCounts && <Box className="fh-household-side"><WorkShareCard view={view} /><RecentDoneCard view={view} /></Box>}
        </Box>
      )}
      {detail && (
        <ChoreDetail
          chore={detail}
          today={view.today}
          canComplete={view.canComplete(detail)}
          canManage={view.isAdult}
          onClose={() => setDetail(null)}
          onComplete={() => complete(detail)}
          onEdit={() => openForm(detail)}
          onDelete={() => remove(detail)}
        />
      )}
      {form && (
        <ChoreForm
          chore={form.chore}
          members={view.members}
          defaultMemberId={view.user?.id ?? view.members[0]?.id ?? ''}
          defaultCategory={view.room ?? 'CLEANING'}
          onClose={() => setForm(null)}
          onDelete={remove}
        />
      )}
      <HouseholdToasts actions={actions} />
    </Box>
  );
}
