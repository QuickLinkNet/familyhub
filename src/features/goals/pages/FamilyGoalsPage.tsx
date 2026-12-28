import { AddRounded } from '@mui/icons-material';
import { Box, Button, ButtonBase, Skeleton, Tooltip } from '@mui/material';
import { useState } from 'react';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { useCreateParam } from '../../../hooks/useCreateParam';
import { useHotkey } from '../../../hooks/useHotkey';
import { GoalCard } from '../components/GoalCard';
import { GoalDetail } from '../components/GoalDetail';
import { GoalForm } from '../components/GoalForm';
import { GoalHero } from '../components/GoalHero';
import { GoalActivityCard, GoalMedalsCard, WeekStepsCard } from '../components/GoalSideCards';
import { GoalToasts } from '../components/GoalToasts';
import { maxActiveGoals } from '../constants/goalOptions';
import { useGoalActions } from '../hooks/useGoalActions';
import { useGoalsView } from '../hooks/useGoalsView';
import type { FamilyGoal } from '../types/familyGoal';

export function FamilyGoalsPage() {
  const actions = useGoalActions();
  const view = useGoalsView(actions);
  const { main, others } = view;
  const [form, setForm] = useState<{ goal: FamilyGoal | null } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = [main, ...others].find(goal => goal?.id === detailId) ?? null;
  const ready = !view.isLoading && !view.isError;
  const full = view.activeCount >= maxActiveGoals;

  const openForm = (goal: FamilyGoal | null = null) => { actions.steps.flush(); setDetailId(null); setForm({ goal }); };
  const remove = (goal: FamilyGoal) => { setDetailId(null); setForm(null); actions.remove(goal); };
  const create = () => { if (view.isAdult && !full) openForm(); };
  useHotkey('n', create, ready && !form && !detail);
  useCreateParam(ready, create);

  const counts = ready && main ? `Familienziele · ${view.activeCount} unterwegs` : 'Familienziele';
  return (
    <Box className="fh-goals">
      <PageHeading
        eyebrow={ready && main ? `${counts} · ${view.weekTotal} ${view.weekTotal === '1' ? 'Schritt' : 'Schritte'} diese Woche` : counts}
        eyebrowMobile={counts}
        title="Was schaffen wir"
        accent="zusammen?"
        titleMobile="Wir schaffen"
        accentMobile="das!"
        actions={view.isAdult && (
          <Tooltip title={full ? 'Schließt zuerst eines der sechs aktiven Familienziele ab.' : ''}>
            <span className="fh-only-wide"><Button variant="contained" disabled={!ready || full} startIcon={<AddRounded />} onClick={create}>Neues Ziel</Button></span>
          </Tooltip>
        )}
      />
      {view.isError ? <LoadErrorPanel description="Die Familienziele konnten nicht geladen werden." onRetry={() => void view.refetch()} /> : (
        <Box className="fh-side-layout">
          {view.isLoading && <Box className="fh-goals-main" aria-label="Familienziele werden geladen"><Skeleton variant="rounded" /><div className="fh-goal-cards"><Skeleton variant="rounded" /><Skeleton variant="rounded" /><Skeleton variant="rounded" /></div></Box>}
          {ready && !main && (
            <StatePanel
              emoji="⛰️"
              title="Euer nächstes Abenteuer wartet."
              description={view.isAdult ? 'Legt ein gemeinsames Ziel fest und feiert jeden kleinen Schritt auf dem Weg dorthin.' : 'Neue Ziele legen die Eltern an. Hast du eine Idee? Sag sie ihnen!'}
              action={view.isAdult && <Button variant="contained" startIcon={<AddRounded />} onClick={create}>Erstes Ziel anlegen</Button>}
            />
          )}
          {ready && main && (
            <Box className="fh-goals-main">
              <GoalHero
                goal={main}
                walker={view.walkerOf(main)}
                celebrate={main.id === actions.celebrated?.id}
                canManage={view.isAdult}
                onStep={() => actions.step(main)}
                onOpen={() => setDetailId(main.id)}
                onEdit={() => openForm(main)}
                onContinue={actions.endCelebration}
              />
              <div className="fh-goal-cards">
                {others.map(goal => <GoalCard key={goal.id} goal={goal} people={view.peopleOf(goal)} onOpen={() => setDetailId(goal.id)} onStep={() => actions.step(goal)} />)}
                {view.isAdult && !full && <ButtonBase className="fh-goal-new fh-only-wide" onClick={create}><AddRounded /><strong>Neues Ziel</strong><small>noch {maxActiveGoals - view.activeCount} von {maxActiveGoals} frei</small></ButtonBase>}
              </div>
            </Box>
          )}
          {ready && <Box className="fh-side-column"><WeekStepsCard view={view} /><GoalActivityCard view={view} /><GoalMedalsCard view={view} /></Box>}
        </Box>
      )}
      {detail && (
        <GoalDetail
          goal={detail}
          entries={view.entriesOf(detail)}
          canManage={view.isAdult}
          onClose={() => setDetailId(null)}
          onStep={() => { setDetailId(null); actions.step(detail); }}
          onEdit={() => openForm(detail)}
          onDelete={() => remove(detail)}
        />
      )}
      {form && <GoalForm goal={form.goal} onClose={() => setForm(null)} onDelete={remove} />}
      <GoalToasts actions={actions} />
    </Box>
  );
}
