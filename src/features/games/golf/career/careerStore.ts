import type { HoleId } from '../model/hole.ts';
import type { ItemId } from '../model/items.ts';
import type { Mode } from '../model/legs.ts';
import type { Result } from '../model/standings.ts';
import type { Bag } from '../play/bag.ts';
import type { Tally } from '../play/tally.ts';
import type { Wear } from '../golfer/wardrobe.ts';

export interface Task { id: string; text: string; have: number; goal: number; coins: number; done: boolean }
export interface Feat extends Task { name: string }
/** Sicht vom Server (GolfCareerService::view). */
export interface Career { coins: number; items: Partial<Record<ItemId, number>>; owned: string[]; worn: Wear; shop: { id: string; price: number }[]; tasks: Task[]; earned: Feat[] }
export interface News { text: string; coins: number }
/** `key` macht jede Meldung einmalig: der Server zählt sie auch nach einem zweiten Senden nur einmal. */
export type CareerEvent = { key: string } & ({ type: 'item'; item: ItemId } | { type: 'round' } | ({ type: 'leg'; hole: HoleId; mode: Mode; tally: Tally } & Result));
export interface CareerRemote {
  load: () => Promise<Career>;
  /** `refused`: der Server will diese Meldungen nie haben. Netzfehler werfen. */
  send: (events: CareerEvent[]) => Promise<(Career & { news: News[] }) | 'refused'>;
  buy: (id: string) => Promise<Career>;
  wear: (worn: Wear) => Promise<Career>;
}
export interface CareerView { career: Career | null; news: News[] }
type Shelf = Pick<Storage, 'getItem' | 'setItem'>;

const BATCH = 40, RETRY_MS = 8000;
export const eventKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** Münzen, Beutel und Meldungen einer Person. Ohne Netz sammelt sich alles auf dem Gerät und geht später zum Server. */
export class CareerStore implements Bag {
  private career: Career | null = null;
  private news: News[] = [];
  private queue: CareerEvent[];
  private view: CareerView = { career: null, news: [] };
  private sending = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly listeners = new Set<() => void>();
  private readonly remote: CareerRemote;
  private readonly shelf: Shelf;
  private readonly slot: string;
  constructor(memberId: string, remote: CareerRemote, shelf: Shelf) {
    this.remote = remote; this.shelf = shelf; this.slot = `familyhub-golf-reports:${memberId}`;
    this.queue = this.stored();
  }
  readonly subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  readonly snapshot = (): CareerView => this.view;

  async load(): Promise<void> {
    try { this.take(await this.remote.load()); } catch { this.later(); return; }
    await this.flush();
  }
  close(): void { clearTimeout(this.timer); }

  count(item: ItemId): number { return this.view.career?.items[item] ?? 0; }
  spend(item: ItemId): void { this.report({ key: eventKey(), type: 'item', item }); }
  report(...events: CareerEvent[]): void {
    this.queue.push(...events.filter(({ key }) => !this.queue.some((old) => old.key === key)));
    this.keep(); this.show();
    void this.flush();
  }
  /** Vor einem neuen Abschnitt: was gerade verdient wurde, ist gelesen. */
  read(): void { this.news = []; this.show(); }
  async buy(id: string): Promise<void> { this.take(await this.remote.buy(id)); }
  async wear(worn: Wear): Promise<void> { this.take(await this.remote.wear(worn)); }

  async flush(): Promise<void> {
    if (this.sending || !this.queue.length) return;
    this.sending = true;
    clearTimeout(this.timer);
    const batch = this.queue.slice(0, BATCH);
    try {
      const answer = await this.remote.send(batch);
      this.queue = this.queue.slice(batch.length);
      this.keep();
      if (answer !== 'refused') { const { news, ...career } = answer; this.news = [...this.news, ...news]; this.take(career); }
    } catch { this.later(); return; } finally { this.sending = false; }
    await this.flush();
  }
  private later(): void { clearTimeout(this.timer); this.timer = setTimeout(() => void (this.career ? this.flush() : this.load()), RETRY_MS); }
  private take(career: Career): void { this.career = career; this.show(); }
  /** Was noch nicht beim Server ist, fehlt im Beutel trotzdem schon. */
  private show(): void {
    const { career, news } = this;
    if (career) {
      const items = { ...career.items };
      for (const event of this.queue) if (event.type === 'item') items[event.item] = Math.max(0, (items[event.item] ?? 0) - 1);
      this.view = { career: { ...career, items }, news };
    } else this.view = { career, news };
    for (const listener of this.listeners) listener();
  }
  private stored(): CareerEvent[] {
    try { const list: unknown = JSON.parse(this.shelf.getItem(this.slot) ?? '[]'); return Array.isArray(list) ? list as CareerEvent[] : []; } catch { return []; }
  }
  private keep(): void { try { this.shelf.setItem(this.slot, JSON.stringify(this.queue)); } catch { /* Gesperrter Speicher: dann gilt es nur bis zum Schließen. */ } }
}
