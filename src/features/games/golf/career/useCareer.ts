import { useEffect, useState, useSyncExternalStore } from 'react';
import { ApiError, apiGet, apiPost, apiPut } from '../../../../services/apiClient';
import { isOffline } from '../../online/onlineApi';
import { CareerStore, type Career, type CareerRemote, type CareerView, type News } from './careerStore';

const remote: CareerRemote = {
  load: () => apiGet<Career>('/golf/career'),
  send: async events => {
    try { return await apiPost<Career & { news: News[] }>('/golf/career/events', { events }); }
    catch (error) {
      if (isOffline(error) || (error instanceof ApiError && error.status !== 422)) throw error;
      return 'refused';
    }
  },
  buy: id => apiPost<Career>('/golf/career/buy', { id }),
  wear: worn => apiPut<Career>('/golf/career/worn', { worn })
};
const NONE: CareerView = { career: null, news: [] };
const silent = () => () => undefined;
const none = () => NONE;

export interface CareerControl extends CareerView { store: CareerStore | null }

/** Golf-Karriere der angemeldeten Person. Ohne Konto (Vorschau) gibt es keine, gespielt wird trotzdem. */
export function useCareer(memberId: string | null): CareerControl {
  const [store] = useState(() => (memberId ? new CareerStore(memberId, remote, { getItem: key => localStorage.getItem(key), setItem: (key, text) => localStorage.setItem(key, text) }) : null));
  const view = useSyncExternalStore(store?.subscribe ?? silent, store?.snapshot ?? none);
  useEffect(() => {
    if (!store) return undefined;
    const again = () => void store.flush();
    void store.load();
    window.addEventListener('online', again);
    return () => { window.removeEventListener('online', again); store.close(); };
  }, [store]);
  return { ...view, store };
}
