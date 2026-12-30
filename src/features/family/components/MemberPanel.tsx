import { CakeOutlined, CallRounded, DevicesRounded, EditOutlined, InfoOutlined, KeyRounded, LockOutlined, PauseCircleOutlineRounded, SmartphoneRounded, SportsEsportsRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import type { ReactNode } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { MetaChip } from '../../../components/atoms/MetaChip';
import { paletteAccent } from '../../../theme/paletteAccent';
import { relativeMoment } from '../../../utils/dates';
import { callCenter } from '../../calls/hooks/useCallCenter';
import { useCallPeople } from '../../calls/hooks/useCallPeople';
import { useAuthDevices } from '../../companion/hooks/useCompanion';
import { familyRoleTitles } from '../constants/familyOptions';
import type { FamilyView } from '../hooks/useFamilyView';
import type { FamilyMember } from '../types/familyMember';
import { birthdayDate, birthdayNoticeDays } from '../utils/birthdays';

interface MemberPanelProps {
  view: FamilyView;
  member: FamilyMember;
  onEdit: () => void;
  onConnect: () => void;
  onGames: () => void;
  onWithoutPin: () => void;
}

const Fact = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <li><span className="fh-widget-icon" aria-hidden="true">{icon}</span><p><small>{label}</small><strong>{children}</strong></p></li>
);

function DevicesFact({ member, today }: { member: FamilyMember; today: string }) {
  const devices = useAuthDevices(true);
  const own = (devices.data ?? []).filter(device => device.revokedAt === null && device.profile.id === member.id);
  if (!devices.data) return null;
  return (
    <Fact icon={<DevicesRounded />} label="Geräte">
      {own.length === 0 ? 'noch keins verbunden' : `${own.length} ${own.length === 1 ? 'Gerät' : 'Geräte'} · ${own.some(device => device.current) ? 'jetzt gerade' : relativeMoment(own[0].lastSeenAt, today)}`}
    </Fact>
  );
}

/** Die gewählte Person: rechte Karte am Rechner, Inhalt des Blatts am Handy. */
export function MemberPanel({ view, member, onEdit, onConnect, onGames, onWithoutPin }: MemberPanelProps) {
  const accent = paletteAccent(member.color);
  const isSelf = member.id === view.user?.id;
  const birthday = view.birthdays.find(entry => entry.member.id === member.id);
  const soon = birthday && birthday.days <= birthdayNoticeDays;
  const mayManage = view.mayManage(member);
  const callable = useCallPeople().data?.find(person => person.id === member.id);
  return (
    <div className="fh-member-panel" style={accent.css}>
      <header>
        <MemberAvatar name={member.name} color={member.color} src={member.avatarUrl ?? undefined} />
        <div><h2>{member.name}</h2><p>{familyRoleTitles[member.role]}{isSelf && ' · das bist du'}</p></div>
        {!member.isActive && <MetaChip icon={<PauseCircleOutlineRounded />}>Pausiert</MetaChip>}
      </header>
      {soon && (
        <div className="fh-member-birthday">
          <span>{birthday.days === 0 ? <b className="is-today">Heute</b> : <><b>{birthday.days}</b><small>{birthday.days === 1 ? 'Tag' : 'Tage'}</small></>}</span>
          <p><strong>{member.name} wird {birthday.turns}</strong><small>am {birthdayDate(birthday.date, true)}</small></p>
          <i aria-hidden="true">🎂</i>
        </div>
      )}
      <ul className="fh-member-facts">
        {!soon && <Fact icon={<CakeOutlined />} label="Geburtstag">{birthday ? `${birthdayDate(birthday.date)} · wird ${birthday.turns}` : 'nicht eingetragen'}</Fact>}
        <Fact icon={<span className="fh-member-color" />} label="Farbe">{accent.label}</Fact>
        {view.isAdmin && <DevicesFact member={member} today={view.today} />}
      </ul>
      {!member.isActive && <p className="fh-form-hint"><InfoOutlined /> {member.name} kann sich gerade nicht anmelden. Alle Daten bleiben erhalten.</p>}
      {!view.isAdult && <p className="fh-form-hint"><LockOutlined /> {isSelf ? 'Name, Farbe und PIN ändern deine Eltern für dich.' : 'Profile ändern können nur Erwachsene.'}</p>}
      {view.isAdult && !mayManage && <p className="fh-form-hint"><LockOutlined /> Dieses Profil ändert nur ein Admin.</p>}
      {(mayManage || callable) && (
        <div className="fh-member-actions">
          {mayManage && <Button variant="contained" startIcon={<EditOutlined />} onClick={onEdit}>Bearbeiten</Button>}
          {callable && <Button variant="outlined" startIcon={<CallRounded />} onClick={() => callCenter.call(callable)}>Anrufen</Button>}
          {mayManage && member.isActive && <Button variant="outlined" startIcon={<SmartphoneRounded />} onClick={onConnect}>Handy verbinden</Button>}
          {mayManage && member.isActive && member.role === 'CHILD' && <Button variant="outlined" startIcon={<KeyRounded />} onClick={onWithoutPin}>Ohne PIN</Button>}
          {mayManage && member.role === 'CHILD' && <Button variant="outlined" startIcon={<SportsEsportsRounded />} onClick={onGames}>Spielstände</Button>}
        </div>
      )}
    </div>
  );
}
