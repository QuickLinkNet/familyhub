import { Link } from 'react-router-dom';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { GenreTaste, Judged } from '../utils/review';
import { decimal, points, possessive } from '../utils/texts';
import { PosterImage } from './PosterImage';

/** Durchschnittsnote je Genre, Balken von der Mitte nach außen. Oben einig, unten uneinig. */
export function GenreCard({ genres }: { genres: GenreTaste[] }) {
  const { members } = useCinemaRoom();
  return (
    <section className="fh-glass fh-review-genres">
      <h2>Wer mag was? <small>Durchschnittsnote von 1 bis 10</small></h2>
      <table>
        <thead><tr><th scope="col">Genre</th>{members.map(member => <th key={member.id} scope="col"><MemberAvatar name={member.name} color={member.color} />{member.name}</th>)}</tr></thead>
        <tbody>
          {genres.map(({ genre, averages }) => (
            <tr key={genre}>
              <th scope="row">{genre}</th>
              {averages.map((value, index) => <td key={index} data-side={index === 0 ? 'one' : 'two'}><span><i style={{ width: `${value * 10}%` }} title={`${genre}, ${members[index].name}: ${decimal(value)}`} /><b>{decimal(value)}</b></span></td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fh-review-scale" aria-hidden="true"><span>oben seid ihr euch einig</span><span>unten müsst ihr verhandeln</span></p>
    </section>
  );
}

/** Siegertreppchen: eure gemeinsame Nummer 1 und die der beiden. */
export function FavouritesCard({ favourites }: { favourites: { both: Judged; own: Judged; other: Judged } }) {
  const { me, partner } = useCinemaRoom();
  const sum = (judged: Judged) => judged.scores.reduce((total, score) => total + score, 0);
  const steps = [
    { key: 'own', judged: favourites.own, label: `${possessive(me.name)} Nummer 1`, note: points(favourites.own.scores[0]) },
    { key: 'both', judged: favourites.both, label: 'Eure Nummer 1', note: `${sum(favourites.both)} von 20` },
    { key: 'other', judged: favourites.other, label: `${possessive(partner?.name ?? '')} Nummer 1`, note: points(favourites.other.scores[1]) },
  ];
  return (
    <section className="fh-glass fh-review-best">
      <h2>Eure Lieblinge</h2>
      <ol>
        {steps.map(({ key, judged: { title }, label, note }) => (
          <li key={key} className={key === 'both' ? 'is-winner' : undefined}>
            <Link to={`/cinema/${title.id}`}><PosterImage title={title.title} kind={title.kind} file={title.poster} /><b>{label}</b><small>{title.title} · {note}</small></Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
