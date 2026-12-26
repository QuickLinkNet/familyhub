export type TitleKind = 'movie' | 'series';
export type TitleStatus = 'wish' | 'watching' | 'seen';
export type OfferKind = 'subscription' | 'free' | 'rent' | 'buy';

export interface CinemaMember { id: string; name: string; color: string }
export interface Wish { memberId: string; urgency: number; sort: number }
/** Verdeckte Noten kommen ohne Zahl und Satz vom Server. */
export interface Rating { memberId: string; score: number | null; sentence: string | null }
export interface Trailer { key: string; language: string }
export interface EpisodeDate { season: number; episode: number; date: string }

/** `episode` ist die nächste Folge, `null` heißt: alles gesehen, was es gibt. */
export interface ProgressStep { season: number; episode: number | null; together: boolean }
export interface Progress extends ProgressStep {
  updatedAt: string;
  seasonEpisodes: number;
  episodeName: string | null;
  episodeRuntime: number | null;
}

export interface CinemaTitle {
  id: string;
  kind: TitleKind;
  title: string;
  status: TitleStatus;
  year: number | null;
  runtime: number | null;
  genres: string[];
  overview: string | null;
  poster: string | null;
  backdrop: string | null;
  trailer: Trailer | null;
  ageRating: string | null;
  seasonCount: number;
  nextEpisode: EpisodeDate | null;
  /** Anbieter, bei denen es ohne Aufpreis läuft. */
  included: string[];
  addedBy: string;
  addedAt: string;
  seenAt: string | null;
  wishes: Wish[];
  ratings: Rating[];
  isRevealed: boolean;
  /** Ob die angemeldete Person den Moment schon hatte. */
  isUncovered: boolean;
  progress: Progress | null;
  commentCount: number;
}

export interface CastMember { name: string; role: string | null }
export interface Provider { id: number; name: string; logo: string | null }
export interface Offer extends Provider { kind: OfferKind }
export interface Season { number: number; episodes: number; date: string | null }
export interface Episode { number: number; name: string; runtime: number | null; date: string | null }
export interface TitleComment { id: string; memberId: string; text: string; createdAt: string }

export interface CinemaTitleDetail extends CinemaTitle {
  cast: CastMember[];
  offers: Offer[];
  seasons: Season[];
  episodes: Episode[];
  comments: TitleComment[];
}

export interface CinemaOverview {
  /** Die eigene Person steht immer vorn. Leer: Erst festlegen, wem das Heimkino gehört. */
  members: CinemaMember[];
  connected: boolean;
  canSetUp: boolean;
  candidates: CinemaMember[];
  subscriptions: number[];
  titles: CinemaTitle[];
}

export interface Suggestion {
  kind: TitleKind;
  sourceId: number;
  title: string;
  year: number | null;
  overview: string | null;
  poster: string | null;
  /** Steht schon im Heimkino. */
  titleId: string | null;
}

export interface TitlePreview {
  kind: TitleKind;
  sourceId: number;
  title: string;
  facts: Pick<CinemaTitle, 'year' | 'runtime' | 'genres' | 'overview' | 'poster' | 'backdrop' | 'trailer' | 'ageRating'> & { offers: Offer[]; seasons: Season[] };
}

export type NewTitle = { kind: TitleKind; urgency: number } & ({ sourceId: number } | { title: string });

export interface NightFilter { kind: TitleKind; maxMinutes: number | null; subscriptionOnly: boolean }
export interface CinemaNight extends NightFilter {
  id: string;
  cards: string[];
  matchId: string | null;
  suggestionId: string | null;
  startedBy: string;
  createdAt: string;
  /** Nur die eigenen Stimmen. */
  votes: { titleId: string; wants: boolean }[];
  swiped: { memberId: string; count: number }[];
}
