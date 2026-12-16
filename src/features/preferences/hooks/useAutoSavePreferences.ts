import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import { errorMessage } from '../../../utils/errorMessage';
import { updateProfilePreferences } from '../api/profilePreferencesApi';
import { defaultPreferences } from '../constants/profilePreferences';
import type { ProfilePreferenceInput, ProfilePreferences } from '../types/profilePreferences';
import { profilePreferencesKey, useProfilePreferences } from './useProfilePreferences';

const bundleMs = 600;

/**
 * Einstellungen ohne Speichern-Knopf: Eine Änderung gilt sofort und wird nacheinander gesendet.
 * Es gehen nur geänderte Felder an den Server, die Filter des Kalenders bleiben unberührt.
 */
export function useAutoSavePreferences() {
  const client = useQueryClient();
  const query = useProfilePreferences();
  const [error, setError] = useTimedMessage();
  const [saved, setSaved] = useTimedMessage(3000);
  const waiting = useRef<ProfilePreferenceInput>({});
  const confirmed = useRef<ProfilePreferences | null>(null);
  const sending = useRef(false);
  const timer = useRef(0);

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    if (sending.current) return;
    sending.current = true;
    while (Object.keys(waiting.current).length > 0) {
      const input = waiting.current;
      waiting.current = {};
      try {
        confirmed.current = await updateProfilePreferences(input);
        client.setQueryData(profilePreferencesKey, { ...confirmed.current, ...waiting.current });
        setSaved('Gespeichert');
      } catch (cause) {
        waiting.current = {};
        client.setQueryData(profilePreferencesKey, confirmed.current);
        setError(errorMessage(cause, 'Die Einstellungen konnten nicht gespeichert werden.'));
      }
    }
    confirmed.current = null;
    sending.current = false;
  }, [client, setError, setSaved]);

  const change = useCallback((input: ProfilePreferenceInput, { bundle = false } = {}) => {
    const current = client.getQueryData<ProfilePreferences>(profilePreferencesKey);
    if (!current) return;
    confirmed.current ??= current;
    waiting.current = { ...waiting.current, ...input };
    client.setQueryData(profilePreferencesKey, { ...current, ...input });
    setError(null);
    setSaved(null);
    window.clearTimeout(timer.current);
    if (bundle) timer.current = window.setTimeout(() => void flush(), bundleMs);
    else void flush();
  }, [client, flush, setError, setSaved]);

  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') void flush(); };
    const onLeave = () => void flush();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onLeave);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onLeave);
      onLeave();
    };
  }, [flush]);

  return { isLoading: query.isLoading, isError: query.isError, refetch: query.refetch, values: { ...defaultPreferences, ...query.data }, change, error, saved };
}

export type AutoSavePreferences = ReturnType<typeof useAutoSavePreferences>;
