import { ChevronRightRounded, KeyOutlined, LockOutlined, SearchRounded } from '@mui/icons-material';
import { Button, InputAdornment, TextField, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { HelpTopic } from '../types/help';
import { splitMatch } from '../utils/helpSearch';

interface HelpIndexProps {
  hits: HelpTopic[];
  /** Am Handy ist kein Thema markiert. */
  currentId?: string;
  query: string;
  onQuery: (query: string) => void;
}

function TopicLink({ topic, query, current }: { topic: HelpTopic; query: string; current: boolean }) {
  const parts = splitMatch(topic.title, query);
  return (
    <Link className="fh-help-topic" to={`#${topic.id}`} aria-current={current || undefined}>
      <topic.icon aria-hidden="true" />
      <span>{parts ? <>{parts[0]}<mark>{parts[1]}</mark>{parts[2]}</> : topic.title}</span>
      <ChevronRightRounded className="fh-help-arrow" aria-hidden="true" />
    </Link>
  );
}

/** Suche und alle erlaubten Themen. */
export function HelpIndex({ hits, currentId, query, onQuery }: HelpIndexProps) {
  const navigate = useNavigate();
  const group = (label: string, belongs: (topic: HelpTopic) => boolean, icon?: ReactNode) => {
    const topics = hits.filter(belongs);
    return topics.length > 0 && (
      <section aria-label={label}>
        <Typography component="h2">{icon}{label}</Typography>
        <div>{topics.map(topic => <TopicLink key={topic.id} topic={topic} query={query} current={topic.id === currentId} />)}</div>
      </section>
    );
  };
  return (
    <nav className="fh-glass fh-help-index" aria-label="Hilfethemen">
      <form role="search" onSubmit={event => { event.preventDefault(); if (query.trim() && hits[0]) navigate(`#${hits[0].id}`); }}>
        <TextField
          fullWidth
          type="search"
          placeholder="Wonach suchst du?"
          value={query}
          onChange={event => onQuery(event.target.value)}
          slotProps={{ htmlInput: { 'aria-label': 'Hilfe durchsuchen' }, input: { startAdornment: <InputAdornment position="start"><SearchRounded /></InputAdornment> } }}
        />
      </form>
      <span style={visuallyHidden} aria-live="polite">{query.trim() && `${hits.length} Treffer`}</span>
      {group('Für alle', topic => !topic.adultsOnly && !topic.adminOnly)}
      {group('Nur für Erwachsene', topic => Boolean(topic.adultsOnly), <LockOutlined aria-hidden="true" />)}
      {group('Nur für Admins', topic => Boolean(topic.adminOnly), <KeyOutlined aria-hidden="true" />)}
      {hits.length === 0 && (
        <div className="fh-help-none">
          <h2>Dazu haben wir nichts.</h2>
          <p>Versuch ein anderes Wort oder frag den Admin eurer Familie.</p>
          <Button variant="outlined" onClick={() => onQuery('')}>Suche leeren</Button>
        </div>
      )}
    </nav>
  );
}
