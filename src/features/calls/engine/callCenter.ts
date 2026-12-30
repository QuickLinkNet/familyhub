import type { MediaProblem } from '../../../utils/mediaAccess';
import type { CallOutcome, CallPerson, CallSignal, CallView } from '../types/call';
import type { CallLink, CallLinkEvents, Switches } from './callLink';
import type { CallMedia, Facing } from './callMedia';
import type { CallTones } from './callTones';

/** opening: Mikrofon geht an · ringing: es klingelt drüben · incoming: es klingelt hier · answering: rangehen */
export type CallPhase = 'idle' | 'opening' | 'ringing' | 'incoming' | 'answering' | 'connecting' | 'talking' | 'over';

export type CallEnding =
  | { kind: 'finished' | 'declined' | 'missed' | 'lost' | 'unreachable' | 'offline' }
  | { kind: 'refused'; text: string }
  | { kind: 'blocked'; problem: MediaProblem };

export interface CallState {
  phase: CallPhase;
  person: CallPerson | null;
  /** Von hier aus gewählt. */
  isOutgoing: boolean;
  hasRung: boolean;
  /** Das Handy drüben hat eine Nachricht bekommen, die App ist dort zu. */
  isNotified: boolean;
  /** Seit wann ihr sprecht, in Millisekunden. */
  since: number | null;
  isShaky: boolean;
  /** Ohne Vermittler müssen beide im selben WLAN sein. */
  isLocalOnly: boolean;
  local: MediaStream | null;
  remote: MediaStream | null;
  own: Switches;
  /** Welche Kamera läuft. Nur das eigene Gesicht steht gespiegelt. */
  facing: Facing;
  other: Switches;
  /** Rangehen klappt nicht, weil Mikrofon oder Kamera gesperrt sind. */
  problem: MediaProblem | null;
  ending: CallEnding | null;
}

export interface CallParts {
  /** Dieses Fenster. */
  device: string;
  api: {
    incoming: () => Promise<CallView | null>;
    start: (memberId: string, device: string) => Promise<CallView>;
    show: (id: string, device: string, after: number) => Promise<CallView>;
    accept: (id: string, device: string) => Promise<CallView>;
    signal: (id: string, device: string, signals: CallSignal[]) => Promise<void>;
    remind: (id: string, device: string) => Promise<{ reached: number }>;
    end: (id: string, device: string, failed?: boolean) => Promise<void>;
    /** Vermittler für Geräte in verschiedenen Netzen. Leer: Es geht nur im eigenen Netz. */
    relay: (id: string) => Promise<RTCIceServer[]>;
  };
  openMedia: (withCamera: boolean) => Promise<CallMedia | MediaProblem>;
  openCamera: (facing: Facing) => Promise<MediaStreamTrack | null>;
  closeMedia: (media: CallMedia | null) => void;
  createLink: (media: CallMedia, servers: RTCIceServer[], events: CallLinkEvents) => CallLink;
  tones: CallTones;
  /** Warum der Server Nein sagt. `null`: gerade kein Netz. */
  refusal: (error: unknown) => string | null;
  now: () => number;
  /** Merkt sich je Gerät, ob die Kamera angehen soll. */
  cameraWish: { get: () => boolean; set: (on: boolean) => void };
}

interface CurrentCall {
  isCaller: boolean;
  id: string | null;
  person: CallPerson;
  startedAt: number;
  remindedAt: number;
  /** Bis dahin müssen sich die Geräte gefunden haben. */
  connectBy: number;
  /** Letzte gelesene Meldung. */
  after: number;
  /** Zugang zum Vermittler, einmal je Anruf. */
  relay: Promise<RTCIceServer[]> | null;
  media: CallMedia | null;
  link: CallLink | null;
}

/** So lange klingelt es, dann gibt das Gerät auf. */
const ringMs = 45_000;
const remindMs = 14_000;
const connectMs = 25_000;
/** So lange darf ein Gespräch weg sein, etwa im Aufzug oder beim Netzwechsel. */
const lostMs = 30_000;
/** So lange wartet eine Meldung, wenn das Netz weg ist, und so oft. */
const retry = { ms: 1000, times: 20 };
const pause = (ms: number) => new Promise<void>(resolve => { setTimeout(resolve, ms); });
const off: Switches = { mic: false, camera: false };
const idle: CallState = { phase: 'idle', person: null, isOutgoing: false, hasRung: false, isNotified: false, since: null, isShaky: false, isLocalOnly: false, local: null, remote: null, own: off, facing: 'user', other: { mic: true, camera: false }, problem: null, ending: null };
const nothing = () => undefined;

const endings: Record<CallOutcome, 'finished' | 'declined' | 'missed' | 'lost'> = { answered: 'finished', declined: 'declined', missed: 'missed', failed: 'lost' };

/** Die Telefonzentrale der App. Sie lebt außerhalb der Seiten, damit ein Gespräch beim Blättern weiterläuft. */
export function createCallCenter({ device, api, openMedia, openCamera, closeMedia, createLink, tones, refusal, now, cameraWish }: CallParts) {
  let state = idle;
  let current: CurrentCall | null = null;
  /** Gerade aufgelegt. Klingelt nicht noch einmal, falls der Server es noch nicht weiß. */
  let lastId: string | null = null;
  const listeners = new Set<() => void>();

  const set = (change: Partial<CallState>) => {
    state = { ...state, ...change };
    for (const listener of listeners) listener();
  };
  /** Während wir warten, kann aufgelegt oder neu gewählt worden sein. */
  const isOn = (call: CurrentCall) => current === call;
  const begin = (person: CallPerson, id: string | null): CurrentCall => {
    current = { isCaller: id === null, id, person, startedAt: now(), remindedAt: 0, connectBy: Infinity, after: 0, relay: null, media: null, link: null };
    return current;
  };

  const relayFor = (call: CurrentCall, id: string) => (call.relay ??= api.relay(id).catch(() => []));

  function finish(ending: CallEnding | null) {
    const call = current;
    current = null;
    lastId = call?.id ?? lastId;
    tones.stop();
    if (state.since !== null) tones.cue('over');
    call?.link?.close();
    closeMedia(call?.media ?? null);
    set(ending ? { ...idle, phase: 'over', person: state.person, isOutgoing: state.isOutgoing, since: state.since, isLocalOnly: state.isLocalOnly, ending } : idle);
  }

  /** Legt auch drüben auf. */
  function quit(call: CurrentCall, ending: CallEnding | null, failed = false) {
    if (call.id) void api.end(call.id, device, failed).catch(nothing);
    finish(ending);
  }

  const refused = (error: unknown): CallEnding => {
    const text = refusal(error);
    return text === null ? { kind: 'offline' } : { kind: 'refused', text };
  };

  /** Verbindungsdaten gehen der Reihe nach raus. Ein kurzer Aussetzer im Netz bricht den Anruf nicht ab. */
  function createOutbox(call: CurrentCall) {
    const waiting: CallSignal[] = [];
    let isBusy = false;
    const flush = async () => {
      if (isBusy) return;
      isBusy = true;
      for (let tries = 0; waiting.length > 0 && call.id && isOn(call) && tries < retry.times;) {
        const batch = waiting.slice(0, 30);
        try { await api.signal(call.id, device, batch); waiting.splice(0, batch.length); tries = 0; }
        catch (error) { if (refusal(error) !== null) break; tries += 1; await pause(retry.ms); }
      }
      isBusy = false;
    };
    return (signals: CallSignal[]) => { waiting.push(...signals); void flush(); };
  }

  function openLink(call: CurrentCall, media: CallMedia, servers: RTCIceServer[]): CallLink {
    const guard = (work: () => void) => () => { if (isOn(call)) work(); };
    const link = createLink(media, servers, {
      send: createOutbox(call),
      onRemote: remote => { if (isOn(call)) set({ remote }); },
      onConnected: guard(() => {
        call.connectBy = Infinity;
        if (state.since === null) { tones.stop(); tones.cue('connected'); }
        set({ phase: 'talking', since: state.since ?? now(), isShaky: false });
      }),
      onShaky: guard(() => {
        if (call.connectBy === Infinity) call.connectBy = now() + lostMs;
        set({ isShaky: true });
      }),
      onSwitches: other => { if (isOn(call)) set({ other }); },
      onBye: guard(() => quit(call, { kind: 'finished' })),
    });
    call.link = link;
    link.setSwitches(state.own);
    return link;
  }

  function useMedia(call: CurrentCall, media: CallMedia) {
    call.media = media;
    set({ local: media.stream, own: { mic: true, camera: media.video !== null }, problem: null });
  }

  const receive = (call: CurrentCall, signals: CallView['signals']) => {
    for (const signal of signals) {
      if (signal.id <= call.after) continue;
      call.after = signal.id;
      void call.link?.receive(signal);
    }
  };

  const remind = (call: CurrentCall) => {
    if (!call.id || now() - call.remindedAt < remindMs) return;
    call.remindedAt = now();
    void api.remind(call.id, device).then(({ reached }) => { if (isOn(call) && reached > 0) set({ isNotified: true }); }).catch(nothing);
  };

  async function call(person: CallPerson) {
    if (current) return;
    const mine = begin(person, null);
    set({ ...idle, phase: 'opening', person, isOutgoing: true, own: { mic: true, camera: cameraWish.get() } });
    const media = await openMedia(state.own.camera);
    if (!isOn(mine)) { if (typeof media !== 'string') closeMedia(media); return; }
    if (typeof media === 'string') { finish({ kind: 'blocked', problem: media }); return; }
    useMedia(mine, media);
    try {
      const view = await api.start(person.id, device);
      if (!isOn(mine)) { void api.end(view.id, device).catch(nothing); return; }
      mine.id = view.id;
      mine.startedAt = now();
      set({ phase: 'ringing', person: view.person, hasRung: view.hasRung });
      tones.ring('outgoing');
      remind(mine);
      const servers = await relayFor(mine, view.id);
      if (!isOn(mine)) return;
      set({ isLocalOnly: servers.length === 0 });
      await openLink(mine, media, servers).offer();
    } catch (error) { if (isOn(mine)) quit(mine, refused(error)); }
  }

  /** Klingelt es bei mir? Läuft auf jeder Seite im Hintergrund. */
  async function watch() {
    if (current) return;
    const view = await api.incoming().catch(() => null);
    if (!view || current || view.id === lastId) return;
    begin(view.person, view.id);
    set({ ...idle, phase: 'incoming', person: view.person, own: { mic: true, camera: cameraWish.get() } });
    tones.ring('incoming');
  }

  async function answer() {
    const mine = current;
    if (!mine?.id || state.phase !== 'incoming') return;
    tones.stop();
    set({ phase: 'answering', problem: null });
    // Schon jetzt, damit das Verbinden schnell geht.
    const relay = relayFor(mine, mine.id);
    const media = await openMedia(state.own.camera);
    if (!isOn(mine)) { if (typeof media !== 'string') closeMedia(media); return; }
    if (typeof media === 'string') { set({ phase: 'incoming', problem: media }); return; }
    useMedia(mine, media);
    try {
      const [view, servers] = await Promise.all([api.accept(mine.id, device), relay]);
      if (!isOn(mine)) return;
      mine.connectBy = now() + connectMs;
      openLink(mine, media, servers);
      set({ phase: 'connecting', isLocalOnly: servers.length === 0 });
      receive(mine, view.signals);
    } catch (error) { if (isOn(mine)) finish(refused(error)); }
  }

  /** Fragt den Server nach dem laufenden Anruf. */
  async function sync() {
    const mine = current;
    if (!mine?.id) return;
    if (now() > mine.connectBy) { quit(mine, { kind: state.since === null ? 'unreachable' : 'lost' }, true); return; }
    if (state.phase === 'ringing') {
      if (now() - mine.startedAt > ringMs) { quit(mine, { kind: 'missed' }); return; }
      remind(mine);
    }
    let view: CallView;
    try { view = await api.show(mine.id, device, mine.after); }
    catch (error) { if (isOn(mine) && refusal(error) !== null) finish({ kind: 'lost' }); return; }
    if (!isOn(mine)) return;
    if (view.status === 'ended') {
      // Wer das Klingeln hier nicht angenommen hat, braucht keinen Abschied.
      const wasRinging = !mine.isCaller && (state.phase === 'incoming' || state.phase === 'answering');
      finish(wasRinging && view.outcome !== 'missed' ? null : { kind: endings[view.outcome ?? 'answered'] });
      return;
    }
    if (!mine.isCaller && view.status === 'active' && !view.isHere && state.phase === 'incoming') { finish(null); return; }
    if (mine.isCaller && state.phase === 'ringing') {
      if (view.status === 'active') {
        tones.stop();
        mine.connectBy = now() + connectMs;
        set({ phase: 'connecting' });
      } else if (view.hasRung && !state.hasRung) set({ hasRung: true });
    }
    receive(mine, view.signals);
  }

  async function changeCamera(on: boolean, facing: Facing) {
    const mine = current;
    if (state.phase === 'incoming') { cameraWish.set(on); set({ own: { ...state.own, camera: on } }); return; }
    if (!mine?.media) return;
    const { media } = mine;
    // Handys geben die zweite Kamera erst her, wenn die erste aus ist.
    if (media.video) { media.video.stop(); media.stream.removeTrack(media.video); media.video = null; }
    const track = on ? await openCamera(facing) : null;
    if (!isOn(mine)) { track?.stop(); return; }
    if (track) { media.stream.addTrack(track); media.video = track; }
    await mine.link?.setVideo(track);
    if (!isOn(mine)) return;
    set({ own: { ...state.own, camera: track !== null }, facing: track ? facing : 'user' });
    mine.link?.setSwitches(state.own);
  }

  return {
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    get: () => state,
    call: (person: CallPerson) => void call(person),
    answer: () => void answer(),
    watch,
    sync,
    /** Auflegen, ablehnen oder aufgeben. */
    hangUp: () => { if (current) quit(current, null); },
    /** Den Abschied wegtippen. */
    dismiss: () => { if (state.phase === 'over') set(idle); },
    toggleMic: () => {
      const audio = current?.media?.audio;
      if (!audio) return;
      audio.enabled = !audio.enabled;
      set({ own: { ...state.own, mic: audio.enabled } });
      current?.link?.setSwitches(state.own);
    },
    toggleCamera: () => { const on = !state.own.camera; if (state.phase !== 'incoming') cameraWish.set(on); void changeCamera(on, state.facing); },
    flipCamera: () => void changeCamera(true, state.facing === 'user' ? 'environment' : 'user'),
  };
}
