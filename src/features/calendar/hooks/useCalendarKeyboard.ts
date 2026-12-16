import { useEffect } from 'react';

export function useCalendarKeyboard(canManage: boolean, cursor: Date, onToday: () => void, onCreate: (day: Date) => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key.toLowerCase() === 't') {
        event.preventDefault();
        onToday();
      }
      if (event.key.toLowerCase() === 'n' && canManage) {
        event.preventDefault();
        onCreate(cursor);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canManage, cursor, onCreate, onToday]);
}
