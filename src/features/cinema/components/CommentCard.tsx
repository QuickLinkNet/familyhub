import { ChatBubbleOutlineRounded, CloseRounded, SendRounded } from '@mui/icons-material';
import { IconButton, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { relativeMoment } from '../../../utils/dates';
import { useAddComment, useRemoveComment } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitleDetail } from '../types/cinema';

/** Gesprächsstoff: kurze Kommentare, die eigenen rechts. */
export function CommentCard({ title }: { title: CinemaTitleDetail }) {
  const { me, memberOf, sideOf, run } = useCinemaRoom();
  const add = useAddComment();
  const remove = useRemoveComment();
  const [text, setText] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (text.trim() && await run(() => add.mutateAsync({ id: title.id, text }), { failure: 'Der Kommentar konnte nicht gespeichert werden.' })) setText('');
  };
  return (
    <section className="fh-glass fh-comment-card">
      <h2 className="fh-panel-title"><ChatBubbleOutlineRounded />Gesprächsstoff</h2>
      {title.comments.length > 0 && (
        <ol>
          {title.comments.map(comment => {
            const author = memberOf(comment.memberId);
            const own = comment.memberId === me.id;
            return (
              <li key={comment.id} className={own ? 'is-own' : undefined} data-side={sideOf(comment.memberId)}>
                <MemberAvatar name={author?.name ?? '?'} color={author?.color} />
                <div><p>{comment.text}</p><small>{own ? 'Du' : author?.name ?? 'Früher dabei'}, {relativeMoment(comment.createdAt)}</small></div>
                {own && <IconButton size="small" aria-label="Kommentar löschen" disabled={remove.isPending} onClick={() => void run(() => remove.mutateAsync(comment.id), { failure: 'Der Kommentar konnte nicht gelöscht werden.' })}><CloseRounded /></IconButton>}
              </li>
            );
          })}
        </ol>
      )}
      <form onSubmit={event => void submit(event)}>
        <TextField fullWidth size="small" value={text} onChange={event => setText(event.target.value)} placeholder="Etwas dazu sagen …" slotProps={{ htmlInput: { maxLength: 300, 'aria-label': 'Kommentar' } }} />
        <IconButton type="submit" aria-label="Senden" disabled={!text.trim() || add.isPending}><SendRounded /></IconButton>
      </form>
    </section>
  );
}
