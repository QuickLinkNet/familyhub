import type { CallSignal } from '../types/call';
import type { CallMedia } from './callMedia';

export interface Switches { mic: boolean; camera: boolean }

export interface CallLinkEvents {
  /** Verbindungsdaten für das andere Gerät. */
  send: (signals: CallSignal[]) => void;
  onRemote: (stream: MediaStream) => void;
  onConnected: () => void;
  /** Gerade weg, etwa beim Wechsel vom WLAN ins Mobilfunknetz. Die Leitung sucht selbst einen neuen Weg. */
  onShaky: () => void;
  onSwitches: (other: Switches) => void;
  onBye: () => void;
}

/** So lange sammelt das Gerät seine Adressen, bevor es sich meldet. Spätere schickt es nach. */
const gatherMs = 800;
/** Der Abschiedsgruß braucht einen Moment, bis er drüben ist. */
const byeMs = 400;
/** Oft fängt sich die Verbindung von allein. Danach bekommt jeder neue Versuch etwas Zeit. */
const mendMs = { first: 2000, next: 7000 };
/** Genug für ein klares Bild und schonend fürs Datenvolumen unterwegs. */
const maxVideoBits = 1_000_000;

/**
 * Verschlüsselte Leitung zwischen zwei Geräten, wenn möglich direkt. Ohne Vermittler (`servers`) finden sie sich nur im selben Netz.
 * Die Leitung hat immer Platz für Ton und Bild, deshalb lässt sich die Kamera jederzeit zuschalten.
 */
export function createCallLink(media: CallMedia, servers: RTCIceServer[], events: CallLinkEvents) {
  const peer = new RTCPeerConnection({ iceServers: servers });
  const remote = new MediaStream();
  const notes = peer.createDataChannel('notes', { negotiated: true, id: 0 });
  let video = media.video;
  let switches: Switches | null = null;
  let isDescribed = false;
  let isClosed = false;
  let isCaller = false;
  let mending: number | undefined;
  let queue: Promise<void> = Promise.resolve();

  const tell = () => { if (switches && notes.readyState === 'open') notes.send(JSON.stringify(switches)); };
  notes.addEventListener('open', tell);
  notes.addEventListener('message', ({ data }) => {
    if (data === 'bye') { events.onBye(); return; }
    try { events.onSwitches(JSON.parse(data as string) as Switches); } catch { /* Unverständliches überhören. */ }
  });
  peer.addEventListener('track', ({ track }) => { remote.addTrack(track); events.onRemote(remote); });
  peer.addEventListener('icecandidate', ({ candidate }) => {
    if (candidate?.candidate && isDescribed) events.send([{ type: 'candidate', candidate: candidate.candidate, sdpMid: candidate.sdpMid, sdpMLineIndex: candidate.sdpMLineIndex }]);
  });
  peer.addEventListener('connectionstatechange', () => {
    if (isClosed) return;
    if (peer.connectionState === 'connected') { window.clearTimeout(mending); mending = undefined; saveData(); events.onConnected(); }
    if (peer.connectionState === 'disconnected' || peer.connectionState === 'failed') { events.onShaky(); if (isCaller) mending ??= window.setTimeout(mend, mendMs.first); }
  });

  const gathered = () => new Promise<void>(resolve => {
    if (peer.iceGatheringState === 'complete') { resolve(); return; }
    window.setTimeout(resolve, gatherMs);
    peer.addEventListener('icegatheringstatechange', () => { if (peer.iceGatheringState === 'complete') resolve(); });
  });
  const describe = async (type: 'offer' | 'answer') => {
    isDescribed = false;
    await peer.setLocalDescription();
    await gathered();
    if (isClosed) return;
    isDescribed = true;
    events.send([{ type, sdp: peer.localDescription?.sdp ?? '' }]);
  };
  const videoSender = () => peer.getTransceivers()[1]?.sender;
  const saveData = () => {
    const sender = videoSender();
    const wishes = sender?.getParameters();
    if (!sender || !wishes?.encodings?.length) return;
    wishes.encodings[0].maxBitrate = maxVideoBits;
    sender.setParameters(wishes).catch(() => undefined);
  };
  /** Neuer Weg, gleiches Gespräch. Das macht nur ein Gerät, sonst kommen sich zwei Versuche in die Quere. */
  function mend() {
    if (isClosed) return;
    mending = window.setTimeout(mend, mendMs.next);
    if (peer.signalingState !== 'stable') return;
    peer.restartIce();
    queue = queue.then(() => describe('offer')).catch(() => undefined);
  }

  const handle = async (signal: CallSignal) => {
    if (signal.type === 'candidate') { await peer.addIceCandidate(signal); return; }
    await peer.setRemoteDescription(signal);
    if (signal.type !== 'offer') return;
    const [sound, picture] = peer.getTransceivers();
    sound.direction = 'sendrecv';
    picture.direction = 'sendrecv';
    await Promise.all([sound.sender.replaceTrack(media.audio), picture.sender.replaceTrack(video)]);
    await describe('answer');
  };

  return {
    /** Nur das anrufende Gerät macht den Anfang. */
    offer: async () => {
      isCaller = true;
      peer.addTransceiver(media.audio, { direction: 'sendrecv' });
      peer.addTransceiver(video ?? 'video', { direction: 'sendrecv' });
      await describe('offer');
    },
    /** Der Reihe nach, auch wenn zwei Antworten kurz nacheinander kommen. */
    receive: (signal: CallSignal) => {
      queue = queue.then(() => (isClosed ? undefined : handle(signal))).catch(() => undefined);
      return queue;
    },
    setVideo: async (track: MediaStreamTrack | null) => { video = track; await videoSender()?.replaceTrack(track); },
    /** Drüben steht dann das Bild der Person statt eines schwarzen Rechtecks. */
    setSwitches: (next: Switches) => { switches = next; tell(); },
    close: () => {
      if (isClosed) return;
      isClosed = true;
      window.clearTimeout(mending);
      if (notes.readyState === 'open') notes.send('bye');
      window.setTimeout(() => peer.close(), byeMs);
    },
  };
}

export type CallLink = ReturnType<typeof createCallLink>;
