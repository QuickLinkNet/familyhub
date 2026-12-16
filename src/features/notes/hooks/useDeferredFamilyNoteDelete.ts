import { useState } from 'react';
import { useDeferredAction } from '../../../components/molecules/useDeferredAction';
import { ApiError } from '../../../services/apiClient';
import { useDeleteFamilyNote } from './useFamilyNotes';
import type { FamilyNote } from '../types/familyNote';

export function useDeferredFamilyNoteDelete(onRestore: (id: string) => void) {
  const remove = useDeleteFamilyNote();
  const [error, setError] = useState<string | null>(null);
  const deferred = useDeferredAction<FamilyNote>({
    commit: note => remove.mutateAsync(note.id),
    restore: note => onRestore(note.id),
    onError: cause => setError(cause instanceof ApiError ? cause.message : 'Der Zettel konnte nicht abgenommen werden.')
  });
  const request = (note: FamilyNote) => {
    setError(null);
    deferred.request(note);
  };

  return { ...deferred, error, request, clearError: () => setError(null) };
}
