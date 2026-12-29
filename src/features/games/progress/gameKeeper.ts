export type GameName = 'sternhafen' | 'wolkenwerft' | 'zahlenfunken' | 'golf';

/** Was von einem Spiel bleibt. `solved` und `best` werden beim Zusammenlegen nie kleiner. */
export interface GameRecord {
  solved: readonly number[];
  best: Readonly<Record<string, number>>;
  /** Das angefangene Spiel. Seinen Aufbau kennt nur das Spiel selbst. */
  state: Readonly<Record<string, unknown>>;
  savedAt: number;
}

export const emptyRecord: GameRecord = { solved: [], best: {}, state: {}, savedAt: 0 };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

/** Trennt den Stand eines Spiels in das, was nur wachsen darf, und den Rest. */
export function splitSave(save: unknown): GameRecord {
  if (!isObject(save)) return emptyRecord;
  const { solved, best, savedAt, ...state } = save;
  return {
    solved: Array.isArray(solved) ? [...new Set(solved.filter(isCount))].sort((a, b) => a - b) : [],
    best: isObject(best) ? Object.fromEntries(Object.entries(best).filter((entry): entry is [string, number] => isCount(entry[1]))) : {},
    state,
    // Stände von früher haben keine Uhrzeit. Sie zählen, bis es einen mit Uhrzeit gibt.
    savedAt: isCount(savedAt) ? savedAt : Object.keys(state).length ? 1 : 0
  };
}

export const joinSave = ({ solved, best, state, savedAt }: GameRecord) => ({ ...state, solved, best, savedAt });

/** Legt zwei Stände zusammen: alle geschafften Level, die höheren Rekorde, das neuere angefangene Spiel. */
export function mergeRecords(first: GameRecord, second: GameRecord): GameRecord {
  const newer = first.savedAt > second.savedAt ? first : second;
  const best = { ...first.best };
  for (const [name, points] of Object.entries(second.best)) best[name] = Math.max(best[name] ?? 0, points);
  return { solved: [...new Set([...first.solved, ...second.solved])].sort((a, b) => a - b), best, state: newer.state, savedAt: newer.savedAt };
}

/** Ob `record` etwas weiß, das in `known` fehlt. */
export const hasNews = (record: GameRecord, known: GameRecord) => record.savedAt > known.savedAt
  || record.solved.some(level => !known.solved.includes(level))
  || Object.entries(record.best).some(([name, points]) => points > (known.best[name] ?? 0));

/** Beim Öffnen eines Spiels geht es beim nächsten offenen Level weiter. */
export function resumeLevel(index: number, solved: readonly number[], total: number) {
  if (!solved.includes(index)) return index;
  const open = Array.from({ length: total }, (_, level) => level).filter(level => !solved.includes(level));
  return open.find(level => level > index) ?? open[0] ?? index;
}

export interface GameRemote {
  load: () => Promise<GameRecord>;
  save: (record: GameRecord) => Promise<GameRecord>;
}

interface GameKeeperOptions {
  /** Speicherplatz dieser Person auf diesem Gerät. */
  localKey: string;
  /** Früherer gemeinsamer Stand des Geräts. Er zählt, solange die Person hier noch keinen eigenen hat. */
  sharedKey?: string;
  /** Fehlt in der Vorschau ohne Anmeldung. */
  remote?: GameRemote;
  storage: Pick<Storage, 'getItem' | 'setItem'>;
  now?: () => number;
  /** Höchstens so oft geht der Stand an den Server. */
  pauseMs?: number;
  retryMs?: number;
  /** So lange wartet ein Spiel beim Öffnen auf den Server. */
  patienceMs?: number;
}

/**
 * Hüter eines Spielstands: Jeder Zug liegt sofort auf dem Gerät und kurz danach auf dem Server.
 * Beim Öffnen werden beide zusammengelegt. Ohne Netz spielt man weiter, der Rest wird nachgereicht.
 */
export function createGameKeeper({ localKey, sharedKey, remote, storage, now = Date.now, pauseMs = 1500, retryMs = 15_000, patienceMs = 5000 }: GameKeeperOptions) {
  let current = emptyRecord;
  let waiting = false;
  let sending = false;
  let closed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const read = (key: string) => {
    try {
      const text = storage.getItem(key);
      return text === null ? null : splitSave(JSON.parse(text));
    } catch { return null; }
  };
  const write = (record: GameRecord) => {
    current = record;
    try { storage.setItem(localKey, JSON.stringify(joinSave(record))); } catch { /* Der Server hat den Stand trotzdem. */ }
  };
  /** Ein zweites Fenster kann inzwischen mehr geschafft haben. */
  const keep = (record: GameRecord) => write(mergeRecords(read(localKey) ?? emptyRecord, record));
  const schedule = (delay: number) => {
    if (!closed && timer === undefined) timer = setTimeout(flush, delay);
  };

  async function push() {
    if (!remote || !waiting || sending) return;
    waiting = false;
    sending = true;
    let delay = pauseMs;
    try {
      const known = await remote.save(current);
      // Der Server zählt mit seiner Uhr. Kam inzwischen nichts Neues dazu, gilt sie auch hier.
      if (waiting) keep(known);
      else write(mergeRecords({ ...current, savedAt: 0 }, known));
    } catch {
      waiting = true;
      delay = retryMs;
    }
    sending = false;
    if (waiting) schedule(delay);
  }

  /** Sofort senden, etwa wenn die App in den Hintergrund geht oder das Netz zurück ist. */
  function flush() {
    clearTimeout(timer);
    timer = undefined;
    void push();
  }

  return {
    flush,
    async load() {
      const local = read(localKey) ?? (sharedKey ? read(sharedKey) : null) ?? emptyRecord;
      let known = emptyRecord;
      let reached = !remote;
      if (remote) {
        const impatient = new Promise<never>((_, reject) => { setTimeout(() => reject(new Error('timeout')), patienceMs); });
        try { known = await Promise.race([remote.load(), impatient]); reached = true; } catch { /* Weiter mit dem Stand vom Gerät. */ }
      }
      keep(mergeRecords(known, local));
      waiting = Boolean(remote) && (!reached || hasNews(current, known));
      if (waiting) schedule(reached ? 0 : retryMs);
      return joinSave(current);
    },
    store(save: object) {
      keep({ ...splitSave(save), savedAt: Math.max(now(), current.savedAt + 1) });
      if (!remote) return;
      waiting = true;
      schedule(pauseMs);
    },
    close() {
      flush();
      closed = true;
    }
  };
}
