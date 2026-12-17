import type { ReactNode } from 'react';
import { CalendarMonthOutlined, ErrorOutlineRounded, HomeOutlined, LockOutlined, PeopleOutlineRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { localeLabel } from '../data/locales';
import type { SetupDraft } from '../hooks/useSetupDraft';
import { timezoneLabel } from '../utils/timezones';

interface SummaryRowProps {
  icon: ReactNode;
  title: string;
  note: string;
  children?: ReactNode;
  onEdit?: () => void;
}

function SummaryRow({ icon, title, note, children, onEdit }: SummaryRowProps) {
  return (
    <li>
      {icon}
      <p><strong>{title}</strong><small>{note}</small></p>
      {children}
      {onEdit && <ButtonBase className="fh-setup-edit" aria-label={`${title} ändern`} onClick={onEdit}>Ändern</ButtonBase>}
    </li>
  );
}

const counted = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Schritt 3: noch einmal alles auf einen Blick. Passwörter und PINs stehen hier nie. */
export function SetupSummary({ draft }: { draft: SetupDraft }) {
  const { household, members, pending } = draft;
  const children = members.filter(member => member.role === 'CHILD').length;
  const adults = counted(members.length - children, 'Erwachsener', 'Erwachsene');
  const edit = (step: number) => (pending ? undefined : () => draft.goBackTo(step));
  return (
    <>
      <DoorTitle accent="Einziehen." focus>Alles bereit zum</DoorTitle>
      <p className="fh-door-lead">Personen könnt ihr später ändern, Name, Sprache und Uhrzeit nicht. Schaut kurz drüber.</p>
      {draft.failure !== null && <p className="fh-door-note is-error" role="alert"><ErrorOutlineRounded /><span>Das hat nicht geklappt. Eure Eingaben sind noch da. {draft.failure}</span></p>}
      <ul className="fh-door-list">
        <SummaryRow icon={<HomeOutlined />} title={household.name.trim()} note={`${localeLabel(household.locale)} · Uhrzeit wie in ${timezoneLabel(household.timezone)}`} onEdit={edit(0)} />
        <SummaryRow icon={<PeopleOutlineRounded />} title={counted(members.length, 'Person', 'Personen')} note={children ? `${adults}, ${counted(children, 'Kind', 'Kinder')}` : adults} onEdit={edit(1)}>
          <span className="fh-setup-people" aria-hidden="true">{members.slice(0, 6).map(member => <MemberAvatar key={member.id} name={member.name} color={member.color} />)}</span>
        </SummaryRow>
        <SummaryRow icon={<CalendarMonthOutlined />} title={`${members.length + 1} Kalender`} note="Einer für alle, dazu einer pro Person" />
      </ul>
      <p className="fh-door-note"><LockOutlined /><span>Danach meldest du dich mit <strong>deinem Passwort</strong> an. Merk es dir gut.</span></p>
    </>
  );
}
