export interface CallPerson {
  id: string;
  /** So, wie die angemeldete Person sie nennt: Kinder sehen den Rufnamen. */
  name: string;
  callName: string | null;
  color: string;
  isChild: boolean;
  photoId: string | null;
}

export type CallOutcome = 'answered' | 'declined' | 'missed' | 'failed';

/** Was sich die beiden Geräte zum Verbinden sagen. */
export type CallSignal =
  | { type: 'offer' | 'answer'; sdp: string }
  | { type: 'candidate'; candidate: string; sdpMid: string | null; sdpMLineIndex: number | null };

export interface CallView {
  id: string;
  status: 'ringing' | 'active' | 'ended';
  outcome: CallOutcome | null;
  person: CallPerson;
  /** Der Anruf läuft an diesem Gerät, nicht an einem anderen derselben Person. */
  isHere: boolean;
  /** Am anderen Ende klingelt eine offene App. */
  hasRung: boolean;
  signals: Array<CallSignal & { id: number }>;
}

export interface RecentCall {
  id: string;
  person: CallPerson;
  isOutgoing: boolean;
  outcome: CallOutcome;
  at: string;
  seconds: number;
}
