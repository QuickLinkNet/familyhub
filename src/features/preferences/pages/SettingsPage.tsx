import { DashboardOutlined, EditOutlined, TvOutlined } from '@mui/icons-material';
import { Box, Button, Skeleton } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useDeferredAction } from '../../../components/molecules/useDeferredAction';
import { FrontDoorCard } from '../../auth/components/FrontDoorCard';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { MemberForm } from '../../family/components/MemberForm';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { BrightnessCard } from '../components/BrightnessCard';
import { CalendarViewCard } from '../components/CalendarViewCard';
import { CardArranger } from '../components/CardArranger';
import { DeviceMessagesCard } from '../components/DeviceMessagesCard';
import { QuietHoursCard } from '../components/QuietHoursCard';
import { dashboardCardOptions, wallCardOptions } from '../constants/profilePreferences';
import { useAutoSavePreferences } from '../hooks/useAutoSavePreferences';

/** Ausblenden ist schon gespeichert, der Hinweis bietet nur den Weg zurück. */
interface HiddenCard { label: string; restore: () => void }

export function SettingsPage() {
  const { user, isAdult } = useCurrentUser();
  const preferences = useAutoSavePreferences();
  const family = useFamilyMembers();
  const [editing, setEditing] = useState(false);
  const hidden = useDeferredAction<HiddenCard>({ commit: () => Promise.resolve(), restore: card => card.restore(), onError: () => undefined });
  const { values, change } = preferences;
  const own = family.data?.find(member => member.id === user?.id) ?? null;
  const ready = !preferences.isLoading && !preferences.isError;
  const dashboardOptions = dashboardCardOptions.filter(option => option.id !== 'ADMIN_SETUP' || user?.role === 'ADMIN');

  return (
    <Box className="fh-settings">
      <PageHeading eyebrow={user ? `Einstellungen · ${user.name}` : 'Einstellungen'} eyebrowMobile="Einstellungen" title="So mag ich es" titleMobile="So mag" accent="am liebsten." accentMobile="ich’s." />
      {preferences.isError && <LoadErrorPanel description="Deine Einstellungen konnten nicht geladen werden." onRetry={() => void preferences.refetch()} />}
      {preferences.isLoading && (
        <div className="fh-settings-layout" aria-label="Einstellungen werden geladen">
          <div><Skeleton variant="rounded" height={104} /><Skeleton variant="rounded" height={400} /><Skeleton variant="rounded" height={300} /></div>
          <div><Skeleton variant="rounded" height={280} /><Skeleton variant="rounded" height={150} /><Skeleton variant="rounded" height={200} /></div>
        </div>
      )}
      {ready && user && (
        <div className="fh-settings-layout">
          <div>
            <section className="fh-glass fh-settings-profile" aria-label="Profil">
              <MemberAvatar name={user.name} color={user.color} />
              <div><h2>{user.name}</h2><p>Gilt nur für dich, auf allen deinen Geräten.</p></div>
              {isAdult && own && <Button variant="outlined" startIcon={<EditOutlined />} onClick={() => setEditing(true)}>Profil</Button>}
            </section>
            <PanelCard title="Meine Übersicht" icon={<DashboardOutlined />}>
              <p className="fh-settings-hint">Antippen blendet aus. Ziehen ändert die Reihenfolge.</p>
              <CardArranger
                look="dashboard"
                label="Meine Übersicht"
                options={dashboardOptions}
                value={values.dashboardCards}
                onChange={dashboardCards => change({ dashboardCards }, { bundle: true })}
                onHidden={(label, dashboardCards) => hidden.request({ label, restore: () => change({ dashboardCards }) })}
              />
            </PanelCard>
            <PanelCard title="Mein Wandmodus" icon={<TvOutlined />}>
              <CardArranger
                look="wall"
                label="Mein Wandmodus"
                options={wallCardOptions}
                value={values.wallCards}
                onChange={wallCards => change({ wallCards }, { bundle: true })}
                onHidden={(label, wallCards) => hidden.request({ label, restore: () => change({ wallCards }) })}
              />
            </PanelCard>
          </div>
          <div>
            <QuietHoursCard preferences={preferences} />
            <CalendarViewCard value={values.calendarView} onChange={calendarView => change({ calendarView })} />
            <BrightnessCard />
            <DeviceMessagesCard />
            <FrontDoorCard />
          </div>
        </div>
      )}
      <span style={visuallyHidden} aria-live="polite">{preferences.saved}</span>
      {editing && own && <MemberForm members={family.data ?? []} member={own} onClose={() => setEditing(false)} />}
      {hidden.pending && <UndoToast message={<><strong>{hidden.pending.label}</strong> ist ausgeblendet</>} seconds={hidden.seconds} onUndo={hidden.undo} onPauseChange={hidden.setPaused} />}
      {preferences.error && <UndoToast message={preferences.error} onUndo={() => undefined} error />}
    </Box>
  );
}
