export type DoorSignKind = 'finger' | 'key';

const lines: Record<DoorSignKind, string> = {
  finger: 'M6.2 5.6A9 9 0 0 1 20.6 10M4 9.4a9 9 0 0 0-.8 4.8M12 6.6a5.7 5.7 0 0 1 5.7 5.7c0 1.7-.1 3.3-.5 4.9M6.3 12.3A5.7 5.7 0 0 1 9 7.5M6.3 12.3c0 1.7-.2 3-.8 4.2M12 9.6a2.7 2.7 0 0 1 2.7 2.7c0 3-.5 5.6-1.6 8.1M9.3 12.3c0 2.9-.5 5-1.6 7M12 12.3c0 3.6-.7 6.1-1.9 8.5M20.8 13.4c0 1.5-.1 2.9-.4 4.2M16.6 19.4l-.4 1.3',
  key: 'M11.5 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M11.5 12H21v3.4M17.2 12v2.6'
};

/** Feines Zeichen auf der Haustür. */
export function DoorSign({ kind }: { kind: DoorSignKind }) {
  return <svg className="fh-fd-sign" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={lines[kind]} /></svg>;
}
