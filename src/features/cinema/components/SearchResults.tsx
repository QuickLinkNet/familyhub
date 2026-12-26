import { CheckRounded, EditOutlined } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { Link } from 'react-router-dom';
import { kindLabels } from '../constants/labels';
import type { Suggestion } from '../types/cinema';
import { splitMatch } from '../utils/texts';
import { PosterImage } from './PosterImage';

interface SearchResultsProps {
  query: string;
  results: Suggestion[];
  picked: Suggestion | null;
  onPick: (suggestion: Suggestion) => void;
  /** „Trotzdem eintragen“, sobald die Suche fertig ist. */
  onManual?: () => void;
  isManual: boolean;
  onLeave: () => void;
}

/** Vorschläge, Filme und Serien gemischt. Was schon auf der Liste steht, führt direkt dorthin. */
export function SearchResults({ query, results, picked, onPick, onManual, isManual, onLeave }: SearchResultsProps) {
  const text = (suggestion: Suggestion) => {
    const [before, match, after] = splitMatch(suggestion.title, query);
    return <span className="fh-rank-text"><b>{before}{match && <mark>{match}</mark>}{after}</b><small>{[suggestion.year, kindLabels[suggestion.kind].one].filter(Boolean).join(' · ')}</small></span>;
  };
  const poster = (suggestion: Suggestion) => <span className="fh-mini-poster"><PosterImage title={suggestion.title} kind={suggestion.kind} file={suggestion.poster} size="small" /></span>;
  return (
    <ul className="fh-search-results" aria-label="Vorschläge">
      {results.map(suggestion => {
        const key = `${suggestion.kind}${suggestion.sourceId}`;
        if (suggestion.titleId) return <li key={key}><ButtonBase component={Link} to={`/cinema/${suggestion.titleId}`} className="fh-search-result is-known" onClick={onLeave}>{poster(suggestion)}{text(suggestion)}<span className="fh-meta-chip"><CheckRounded />Schon drauf</span></ButtonBase></li>;
        const isPicked = !isManual && picked === suggestion;
        return <li key={key}><ButtonBase className={`fh-search-result${isPicked ? ' is-picked' : ''}`} aria-pressed={isPicked} onClick={() => onPick(suggestion)}>{poster(suggestion)}{text(suggestion)}</ButtonBase></li>;
      })}
      {onManual && (
        <li><ButtonBase className={`fh-search-result is-manual${isManual ? ' is-picked' : ''}`} aria-pressed={isManual} onClick={onManual}>
          <EditOutlined /><span className="fh-rank-text"><b>„{query.trim()}“ trotzdem eintragen</b><small>{results.length === 0 ? 'Nichts gefunden. ' : ''}Dann ohne Plakat und Trailer</small></span>
        </ButtonBase></li>
      )}
    </ul>
  );
}
