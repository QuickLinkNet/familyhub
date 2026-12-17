import { useState } from 'react';
import { errorMessage } from '../../../utils/errorMessage';
import type { BackupFile } from '../types/backup';
import { useRestoreBackup, useRestoreUploadedArchive, useRestoreUploadedBackup } from './useBackups';

export type RestoreTarget = { kind: 'backup'; backup: BackupFile } | { kind: 'file' | 'archive'; file: File };

/** Eine Sicherung, eine Datei oder ein Archiv einspielen und danach neu laden. */
export function useRestore() {
  const [target, setTarget] = useState<RestoreTarget | null>(null);
  const backup = useRestoreBackup();
  const file = useRestoreUploadedBackup();
  const archive = useRestoreUploadedArchive();
  const actions = [backup, file, archive];
  const failure = actions.find(action => action.error)?.error;
  const open = (next: RestoreTarget | null) => {
    actions.forEach(action => action.reset());
    setTarget(next);
  };
  const confirm = () => {
    if (!target) return;
    const options = { onSuccess: () => window.location.reload() };
    if (target.kind === 'backup') backup.mutate(target.backup.id, options);
    else (target.kind === 'file' ? file : archive).mutate(target.file, options);
  };
  return {
    target,
    open,
    confirm,
    busy: actions.some(action => action.isPending || action.isSuccess),
    error: failure ? errorMessage(failure, 'Das Einspielen hat nicht geklappt. Es wurde nichts geändert.') : null,
  };
}
