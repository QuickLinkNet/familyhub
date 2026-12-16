import { AddRounded, CheckRounded, GroupRounded } from '@mui/icons-material';
import { Button, ButtonBase, InputBase, ListItemIcon, Menu, MenuItem } from '@mui/material';
import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import { errorMessage } from '../../../utils/errorMessage';
import type { FamilyMember } from '../../family/types/familyMember';
import { useCreateFamilyListItem } from '../hooks/useFamilyLists';

interface ListQuickAddProps {
  listId: string;
  members: FamilyMember[];
  /** Person aus dem aktiven Filter, sonst `''`. */
  suggestedPerson: string;
  inputRef: RefObject<HTMLInputElement | null>;
  autoFocus: boolean;
}

/** Schreibzeile: Enter fügt hinzu und lässt den Cursor stehen. Die Person bleibt für den nächsten Punkt. */
export function ListQuickAdd({ listId, members, suggestedPerson, inputRef, autoFocus }: ListQuickAddProps) {
  const create = useCreateFamilyListItem();
  const [title, setTitle] = useState('');
  const [personId, setPersonId] = useState(suggestedPerson);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [error, setError] = useTimedMessage();
  const person = members.find(member => member.id === personId);

  useEffect(() => { if (suggestedPerson) setPersonId(suggestedPerson); }, [suggestedPerson]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const text = title.trim();
    if (!text || create.isPending) return;
    setError(null);
    setTitle('');
    inputRef.current?.focus();
    try {
      await create.mutateAsync({ listId, item: { title: text, note: '', assignedToMemberId: person?.id ?? null } });
    } catch (cause) {
      setTitle(current => current || text);
      setError(errorMessage(cause, 'Der Punkt konnte nicht hinzugefügt werden.'));
    }
  };
  const choose = (id: string) => () => { setPersonId(id); setAnchor(null); };

  return (
    <form className="fh-quick-line" onSubmit={event => void submit(event)}>
      <AddRounded />
      <InputBase
        fullWidth
        autoFocus={autoFocus}
        inputRef={inputRef}
        value={title}
        onChange={event => setTitle(event.target.value)}
        placeholder="Was kommt noch drauf?"
        inputProps={{ maxLength: 120, enterKeyHint: 'done', 'aria-label': 'Neuer Punkt' }}
      />
      <ButtonBase className="fh-quick-person" aria-haspopup="menu" aria-label={`Wer kümmert sich? ${person?.name ?? 'Gemeinsam'}`} onClick={event => setAnchor(event.currentTarget)}>
        {person ? <MemberAvatar name={person.name} color={person.color} /> : <GroupRounded />}
        <span>{person?.name ?? 'Gemeinsam'}</span>
      </ButtonBase>
      {title.trim() && <Button type="submit" variant="contained" aria-label="Hinzufügen" disabled={create.isPending}><CheckRounded /><span>Hinzufügen</span></Button>}
      {error && <p role="alert">{error}</p>}
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <MenuItem selected={!person} onClick={choose('')}><ListItemIcon><GroupRounded fontSize="small" /></ListItemIcon>Gemeinsam</MenuItem>
        {members.map(member => (
          <MenuItem key={member.id} selected={member.id === personId} onClick={choose(member.id)}>
            <ListItemIcon><MemberAvatar name={member.name} color={member.color} sx={{ width: 26, height: 26, fontSize: 12 }} /></ListItemIcon>
            {member.name}
          </MenuItem>
        ))}
      </Menu>
    </form>
  );
}
