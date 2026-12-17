import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useRef } from 'react';
import { BackLink } from '../../../components/atoms/BackLink';
import { OpenSourceNotice } from '../../../components/atoms/OpenSourceNotice';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { HelpIndex } from '../components/HelpIndex';
import { HelpLeaflet } from '../components/HelpLeaflet';
import { useHelpTopic } from '../hooks/useHelpTopic';

export function HelpPage() {
  const { breakpoints } = useTheme();
  const mobile = useMediaQuery(breakpoints.down('sm'), { noSsr: true });
  const stacked = useMediaQuery(breakpoints.down('lg'), { noSsr: true });
  const { topics, hits, query, setQuery, topic, next, isOpen } = useHelpTopic();
  const title = useRef<HTMLHeadingElement>(null);
  const shown = useRef(topic.id);
  const showLeaflet = !mobile || isOpen;

  // Nach dem Antippen: am Handy auf den Titel, am Tablet zum Faltblatt unter der Liste.
  useEffect(() => {
    const changed = shown.current !== topic.id;
    shown.current = topic.id;
    if (mobile) {
      window.scrollTo(0, 0);
      if (isOpen) title.current?.focus({ preventScroll: true });
    } else if (changed && stacked) {
      title.current?.closest('article')?.scrollIntoView({ block: 'start', behavior: document.documentElement.dataset.familyhubMotion === 'reduced' ? 'auto' : 'smooth' });
    }
  }, [topic.id, isOpen, mobile, stacked]);

  return (
    <Box className="fh-help">
      {mobile && isOpen ? <BackLink to="/help">Hilfe</BackLink> : <PageHeading eyebrow={`Hilfe · ${topics.length} Anleitungen`} title="So" accent="geht das." />}
      <div className="fh-help-layout">
        {(!mobile || !isOpen) && <HelpIndex hits={hits} currentId={mobile ? undefined : topic.id} query={query} onQuery={setQuery} />}
        {showLeaflet && <HelpLeaflet topic={topic} next={next} titleRef={title} />}
        {!showLeaflet && <OpenSourceNotice />}
      </div>
    </Box>
  );
}
