import { useAuthSession } from './useAuth';

/** Angemeldete Person und ob sie zu den Erwachsenen gehört. */
export function useCurrentUser() {
  const user = useAuthSession().data?.user ?? null;
  return { user, isAdult: user?.role === 'ADMIN' || user?.role === 'PARENT' };
}
