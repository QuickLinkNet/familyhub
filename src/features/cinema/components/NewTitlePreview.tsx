import { CheckRounded, PlayArrowRounded } from '@mui/icons-material';
import { Button, Skeleton } from '@mui/material';
import { useState } from 'react';
import { usePreview } from '../hooks/useTitleSearch';
import type { Suggestion } from '../types/cinema';
import { shortFacts } from '../utils/texts';
import { PosterImage } from './PosterImage';
import { TrailerFrame } from './TrailerFrame';

/** Alles zum gewählten Vorschlag, noch bevor er auf der Liste steht. */
export function NewTitlePreview({ suggestion }: { suggestion: Suggestion }) {
  const [playing, setPlaying] = useState(false);
  const preview = usePreview(suggestion);
  const facts = preview.data?.facts;
  const offer = facts?.offers.find(entry => entry.kind === 'subscription' || entry.kind === 'free') ?? facts?.offers[0];
  const found = facts ? [
    facts.poster && 'Plakat', facts.overview && 'Handlung', facts.trailer && 'Trailer', (facts.runtime || facts.seasons.length > 0) && 'Laufzeit', offer && 'Wo er läuft',
  ].filter(Boolean) : [];
  if (playing && facts?.trailer) return <TrailerFrame trailer={facts.trailer} title={suggestion.title} onClose={() => setPlaying(false)} />;
  return (
    <div className="fh-title-line">
      <PosterImage title={suggestion.title} kind={suggestion.kind} file={suggestion.poster} />
      <div>
        <h3>{suggestion.title}</h3>
        {facts ? <p>{[shortFacts({ kind: suggestion.kind, ...facts, seasonCount: facts.seasons.length }), facts.year, offer?.name].filter(Boolean).join(' · ')}</p> : preview.isLoading && <Skeleton width="70%" />}
        <p className="fh-title-story">{facts?.overview ?? suggestion.overview ?? 'Keine Handlung hinterlegt.'}</p>
        <ul className="fh-found" aria-label="Automatisch gefunden">{found.map(label => <li key={String(label)}><CheckRounded />{label}</li>)}</ul>
        {facts?.trailer && <Button size="small" startIcon={<PlayArrowRounded />} onClick={() => setPlaying(true)}>Trailer</Button>}
      </div>
    </div>
  );
}
