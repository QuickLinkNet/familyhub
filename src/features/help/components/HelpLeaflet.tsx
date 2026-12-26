import { ChevronRightRounded, InfoOutlined } from '@mui/icons-material';
import { Button, Link as ExternalLink } from '@mui/material';
import type { Ref } from 'react';
import { Link } from 'react-router-dom';
import { OpenSourceNotice } from '../../../components/atoms/OpenSourceNotice';
import type { HelpTopic } from '../types/help';
import { HelpScene } from './HelpScene';

interface HelpLeafletProps { topic: HelpTopic; next: HelpTopic; titleRef: Ref<HTMLHeadingElement> }

/** Eine Anleitung als Faltblatt mit drei Flächen. */
export function HelpLeaflet({ topic, next, titleRef }: HelpLeafletProps) {
  return (
    <article className="fh-glass fh-leaflet" aria-labelledby="help-title">
      <header>
        <span className="fh-leaflet-icon" aria-hidden="true"><topic.icon /></span>
        <div><h2 id="help-title" ref={titleRef} tabIndex={-1}>{topic.title}</h2><p>{topic.summary}</p></div>
      </header>
      {topic.action && <Button className="fh-leaflet-action" component={Link} to={topic.action.to} variant="contained" endIcon={<ChevronRightRounded />}>{topic.action.label}</Button>}
      <ol key={topic.id}>
        {topic.steps.map((step, index) => (
          <li key={step.title}>
            <span className="fh-leaflet-number" aria-hidden="true">{index + 1}</span>
            <HelpScene picture={step.picture} />
            <div><h3>{step.title}</h3><p>{step.text}</p></div>
          </li>
        ))}
      </ol>
      {topic.warning && <p className="fh-form-hint is-warning"><InfoOutlined aria-hidden="true" /> {topic.warning}</p>}
      {topic.credits && <div className="fh-leaflet-credits">{topic.credits.logo && <img src={`${import.meta.env.BASE_URL}${topic.credits.logo.src}`} alt={topic.credits.logo.alt} />}<p>{topic.credits.text} <ExternalLink href={topic.credits.href} target="_blank" rel="noreferrer">{topic.credits.label}</ExternalLink></p></div>}
      <footer>
        <Link className="fh-leaflet-next" to={`#${next.id}`}><next.icon aria-hidden="true" /><span>Als Nächstes: {next.title}</span><ChevronRightRounded aria-hidden="true" /></Link>
        <OpenSourceNotice />
      </footer>
    </article>
  );
}
