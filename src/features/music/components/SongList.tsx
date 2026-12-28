import { EditOutlined } from '@mui/icons-material';
import { ButtonBase, IconButton } from '@mui/material';
import { AvatarStack } from '../../../components/atoms/AvatarStack';
import type { FamilyMember } from '../../family/types/familyMember';
import { musicPlayer, useMusicPlayer } from '../player/useMusicPlayer';
import type { Song } from '../types/song';
import { formatTime } from '../utils/songText';
import { SongCover } from './SongCover';

interface SongListProps {
  songs: Song[];
  /** Nur für Erwachsene: für wen ein Lied ist, und ein Stift zum Ändern. */
  manage?: { kids: FamilyMember[]; onEdit: (song: Song) => void };
}

/** Tanzende Balken am laufenden Lied. */
const Equalizer = () => <span className="fh-equalizer" aria-hidden="true"><i /><i /><i /></span>;

export function SongList({ songs, manage }: SongListProps) {
  const { current, playing } = useMusicPlayer();
  return (
    <ul className="fh-song-list">
      {songs.map(song => {
        const isCurrent = current?.id === song.id;
        const runs = isCurrent && playing;
        const listeners = manage?.kids.filter(kid => song.memberIds.includes(kid.id)) ?? [];
        return (
          <li key={song.id} className={`${isCurrent ? 'is-current' : ''}${runs ? ' is-playing' : ''}`}>
            <ButtonBase aria-label={`${song.title} ${runs ? 'anhalten' : 'abspielen'}`} onClick={() => musicPlayer.play(songs, song.id)}>
              <SongCover song={song} />
              <strong>{song.title}</strong>
              {isCurrent ? <Equalizer /> : <span className="fh-song-length">{song.duration ? formatTime(song.duration) : ''}</span>}
            </ButtonBase>
            {manage && <>
              {listeners.length ? <AvatarStack people={listeners} size={28} max={3} /> : <span className="fh-song-for-all">alle</span>}
              <IconButton aria-label={`${song.title} bearbeiten`} onClick={() => manage.onEdit(song)}><EditOutlined /></IconButton>
            </>}
          </li>
        );
      })}
    </ul>
  );
}
