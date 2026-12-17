import { AddRounded, CloseRounded } from '@mui/icons-material';
import { CircularProgress, IconButton } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { apiAssetUrl } from '../../../services/apiClient';
import type { WallPhoto } from '../../wall/types/wallPresentation';

export const WALL_PHOTO_LIMIT = 8;

interface WallPhotosProps { photos: WallPhoto[]; canAdd: boolean; uploading: boolean; onAdd: (photo: File) => void; onRemove: (photo: WallPhoto) => void }

export function WallPhotos({ photos, canAdd, uploading, onAdd, onRemove }: WallPhotosProps) {
  return (
    <div className="fh-wall-photos">
      {photos.map((photo, index) => (
        <span key={photo.id}>
          <img src={apiAssetUrl(`/wall-photos/${photo.id}`)} alt={`Wandfoto ${index + 1}`} loading="lazy" />
          <IconButton aria-label={`Wandfoto ${index + 1} entfernen`} onClick={() => onRemove(photo)}><CloseRounded /></IconButton>
        </span>
      ))}
      {canAdd && (
        <label className={uploading ? 'is-busy' : undefined}>
          {uploading ? <CircularProgress size={22} aria-label="Foto wird hochgeladen" /> : <AddRounded aria-hidden="true" />}
          <input style={visuallyHidden} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Foto hinzufügen" disabled={uploading} onChange={event => { const file = event.target.files?.[0]; if (file) onAdd(file); event.target.value = ''; }} />
        </label>
      )}
    </div>
  );
}
