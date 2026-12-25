import { useId, useState } from 'react';
import { BlockRounded, CloseRounded, RestoreRounded } from '@mui/icons-material';
import { Dialog } from '@mui/material';
import { DIFFICULTIES, QUESTION_BANK, type QuizQuestion } from '../data/ruecksitzQuiz';
import { QUIZ_RATINGS, type QuestionReview, type QuizRating } from '../data/quizSelection';

export function QuizRatingButtons({ rating, onRate }: { rating?: QuizRating; onRate: (rating: QuizRating) => void }) {
  return <div className="fh-game-rating" role="group" aria-label="Schwierigkeit der Frage bewerten">
    {QUIZ_RATINGS.map(item => <button className="fh-game-button is-quiet" key={item.id} type="button"
      aria-pressed={rating === item.id} onClick={() => onRate(item.id)}>{item.label}</button>)}
  </div>;
}

export function QuizReviewDialog({ reviews, onUpdate, onClose }: {
  reviews: Record<string, QuestionReview>;
  onUpdate: (id: string, patch: QuestionReview) => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const filterId = useId();
  const [all, setAll] = useState(false);
  const [search, setSearch] = useState('');
  const term = search.trim().toLocaleLowerCase('de');
  const questions = QUESTION_BANK.filter(question => {
    const entry = reviews[question.id];
    return (all || entry?.excluded || entry?.rating) && question.prompt.toLocaleLowerCase('de').includes(term);
  });
  return <Dialog open fullWidth maxWidth="sm" onClose={onClose} aria-labelledby={titleId}
    slotProps={{ paper: { className: 'fh-game-review-dialog' } }}>
    <header className="fh-game-review-header">
      <h2 id={titleId}>Fragen verwalten</h2>
      <button className="fh-game-icon-action" type="button" aria-label="Fragenverwaltung schließen" onClick={onClose}><CloseRounded /></button>
    </header>
    <p>Bewertungen und gestrichene Fragen werden auf diesem Gerät gespeichert.</p>
    <div className="fh-game-rating" role="group" aria-label="Fragen filtern">
      <button className="fh-game-button is-quiet" type="button" aria-pressed={!all} onClick={() => setAll(false)}>Bewertet & gestrichen</button>
      <button className="fh-game-button is-quiet" type="button" aria-pressed={all} onClick={() => setAll(true)}>Alle Fragen</button>
    </div>
    <label className="fh-game-player-name" htmlFor={filterId}><span className="fh-game-sr-only">Fragen suchen</span>
      <input id={filterId} type="search" value={search} placeholder="Fragen suchen" onChange={event => setSearch(event.target.value)} />
    </label>
    <ul className="fh-game-review-list">
      {questions.map(question => <ReviewRow key={question.id} question={question} review={reviews[question.id]}
        onUpdate={patch => onUpdate(question.id, patch)} />)}
    </ul>
    {!questions.length && <p>{term ? 'Keine passende Frage gefunden.' : 'Hier erscheinen eure Bewertungen und gestrichenen Fragen.'}</p>}
  </Dialog>;
}

function ReviewRow({ question, review, onUpdate }: {
  question: QuizQuestion; review?: QuestionReview; onUpdate: (patch: QuestionReview) => void;
}) {
  return <li>
    <span className="fh-game-kicker">{DIFFICULTIES.find(level => level.id === question.difficulty)?.label}{review?.excluded ? ' · Gestrichen' : ''}</span>
    <strong>{question.prompt}</strong>
    <div className="fh-game-inline-actions">
      <QuizRatingButtons rating={review?.rating} onRate={rating => onUpdate({ rating })} />
      <button type="button" className="fh-game-small-action" onClick={() => onUpdate({ excluded: !review?.excluded })}>
        {review?.excluded ? <><RestoreRounded /> Wieder aufnehmen</> : <><BlockRounded /> Streichen</>}
      </button>
    </div>
  </li>;
}
