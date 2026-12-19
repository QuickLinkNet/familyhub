import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { errorMessage } from '../../../utils/errorMessage';
import { getMediaBackup, restoreMediaPart } from '../api/mediaBackupApi';
import type { MediaRestoreReport } from '../utils/mediaText';

const mediaBackupKey = ['admin-media-backup'] as const;

export const useMediaBackup = () => useQuery({ queryKey: mediaBackupKey, queryFn: ({ signal }) => getMediaBackup(signal) });

/** Mehrere Teile nacheinander einspielen. Ein schlechter Teil hält die anderen nicht auf. */
export function useMediaRestore() {
  const client = useQueryClient();
  const [progress, setProgress] = useState({ sent: 0, total: 0, part: 0, parts: 0 });
  const restore = useMutation({
    mutationFn: async (files: File[]) => {
      const total = files.reduce((sum, file) => sum + file.size, 0);
      const report: MediaRestoreReport = { installed: 0, present: 0, different: 0, unknown: 0, damaged: [], missingCount: null, failed: [] };
      let before = 0;
      for (const [index, file] of files.entries()) {
        const show = (bytes: number) => setProgress({ sent: before + bytes, total, part: index + 1, parts: files.length });
        show(0);
        try {
          const result = await restoreMediaPart(file, show);
          report.installed += result.installed;
          report.present += result.present;
          report.different += result.different;
          report.unknown += result.unknown;
          report.damaged.push(...result.damaged);
          report.missingCount = result.missingCount;
        } catch (cause) {
          report.failed.push({ name: file.name, reason: errorMessage(cause, 'Die Übertragung ist abgebrochen.') });
        }
        before += file.size;
      }
      return report;
    },
    onSettled: () => client.invalidateQueries({ queryKey: mediaBackupKey })
  });
  return { start: restore.mutate, busy: restore.isPending, report: restore.data, progress };
}
