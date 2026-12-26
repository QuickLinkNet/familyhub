import { AccessTimeRounded, LiveTvRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { getInitials, MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { formatDay, localDate } from '../../../utils/dates';
import { cinemaImageUrl } from '../api/cinemaApi';
import { offerLabels } from '../constants/labels';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import { eveningMinutes } from '../hooks/usePlanEvening';
import type { CinemaTitleDetail, Offer } from '../types/cinema';
import { clock, endOf, suggestedStart } from '../utils/evening';
import { shortFacts } from '../utils/texts';
import { PosterImage } from './PosterImage';

const visibleOffers = 6;

/** Wo es läuft. Dienste, die ihr habt, stehen vorn und sind hervorgehoben. */
function Offers({ offers, subscriptions }: { offers: Offer[]; subscriptions: number[] }) {
  const included = (offer: Offer) => offer.kind === 'free' || (offer.kind === 'subscription' && (subscriptions.length === 0 || subscriptions.includes(offer.id)));
  const sorted = [...offers].sort((a, b) => Number(included(b)) - Number(included(a))).slice(0, visibleOffers);
  return (
    <>
      <h3>Läuft bei</h3>
      {sorted.length > 0
        ? <ul className="fh-offers">{sorted.map(offer => <li key={offer.id} className={included(offer) ? 'is-included' : undefined}>{offer.logo ? <img src={cinemaImageUrl('w92', offer.logo)} alt="" loading="lazy" /> : <LiveTvRounded />}<span><b>{offer.name}</b><small>{offerLabels[offer.kind]}</small></span></li>)}</ul>
        : <p className="fh-cine-hint">Gerade nirgends im Streaming.</p>}
      <p className="fh-cine-hint">Quellen: JustWatch und TMDB, <Link to="/help#cinema">mehr dazu</Link></p>
    </>
  );
}

/** Seitenkarte: Plakat, Handlung, Anbieter, Besetzung und wer es eingetragen hat. */
export function TitleFacts({ title }: { title: CinemaTitleDetail }) {
  const { overview, memberOf } = useCinemaRoom();
  const author = memberOf(title.addedBy);
  const start = suggestedStart(new Date());
  return (
    <aside className="fh-glass fh-title-facts" aria-label="Angaben zum Titel">
      <div className="fh-title-line">
        <PosterImage title={title.title} kind={title.kind} file={title.poster} />
        <div>
          {title.year && title.year >= new Date().getFullYear() && <span className="fh-meta-chip is-stars">Neu {title.year}</span>}
          <p>{shortFacts(title)}</p>
          <p>{[title.year, title.ageRating && `ab ${title.ageRating}`].filter(Boolean).join(' · ')}</p>
          {title.genres.length > 1 && <p>{title.genres.slice(1).join(', ')}</p>}
        </div>
      </div>
      {title.overview && <p className="fh-title-overview">{title.overview}</p>}
      {(overview.connected || title.offers.length > 0) && <Offers offers={title.offers} subscriptions={overview.subscriptions} />}
      <h3>Eingetragen von</h3>
      <div className="fh-title-author"><MemberAvatar name={author?.name ?? '?'} color={author?.color} /><b>{author?.name ?? 'Früher dabei'}</b><small>am {formatDay(localDate(new Date(title.addedAt)), { day: 'numeric', month: 'long' })}</small></div>
      {title.cast.length > 0 && <>
        <h3>Mit dabei</h3>
        <ul className="fh-cast">{title.cast.map(person => <li key={person.name + person.role}><i aria-hidden="true">{getInitials(person.name)}</i><span>{person.name}{person.role && <small>{person.role}</small>}</span></li>)}</ul>
      </>}
      {title.kind === 'movie' && title.runtime && title.status !== 'seen' && <p className="fh-episode-news"><AccessTimeRounded /><span>Startet ihr um <b>{clock(start)}</b>, seid ihr um <b>{clock(endOf(start, eveningMinutes(title)))}</b> fertig.</span></p>}
    </aside>
  );
}
