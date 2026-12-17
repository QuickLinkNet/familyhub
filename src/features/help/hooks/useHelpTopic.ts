import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { adminTopics } from '../data/adminTopics';
import { familyTopics } from '../data/familyTopics';
import { matches } from '../utils/helpSearch';

/** Das offene Thema steht im Anker. Unbekanntes und nicht Erlaubtes fällt still auf das erste Thema zurück. */
export function useHelpTopic() {
  const { hash } = useLocation();
  const isAdmin = useCurrentUser().user?.role === 'ADMIN';
  const [query, setQuery] = useState('');
  const topics = useMemo(() => (isAdmin ? [...familyTopics, ...adminTopics] : familyTopics), [isAdmin]);
  const hits = useMemo(() => topics.filter(topic => matches(topic, query)), [topics, query]);
  const index = Math.max(0, topics.findIndex(topic => topic.id === hash.slice(1)));
  return { topics, hits, query, setQuery, topic: topics[index], next: topics[(index + 1) % topics.length], isOpen: hash.length > 1 };
}
