import { CalendarMonthOutlined, CheckRounded, LiveTvRounded } from '@mui/icons-material';
import { Button, ButtonBase } from '@mui/material';
import { useEffect, useRef } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { formatDay } from '../../../utils/dates';
import { useEpisodeStep } from '../hooks/useEpisodeStep';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitleDetail } from '../types/cinema';
import { duration } from '../utils/texts';

/** Staffel und Folge. Tippt auf eine Folge, um dort weiterzumachen. Kommende Titel bleiben bei „Nur zusammen“ verdeckt. */
export function EpisodeCard({ title }: { title: CinemaTitleDetail }) {
  const { partner } = useCinemaRoom();
  const { goTo, seen, isPending } = useEpisodeStep(title);
  const { progress, seasons, episodes, nextEpisode } = title;
  const season = progress?.season ?? 1;
  const current = progress ? progress.episode ?? Infinity : 0;
  const together = progress?.together ?? Boolean(partner);
  const count = Math.max(seasons.find(entry => entry.number === season)?.episodes ?? 0, episodes.length);
  // Lange Staffeln: Die nächste Folge steht gleich im Bild.
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const next = list.current?.children[current - 1] as HTMLElement | undefined;
    if (list.current && next) list.current.scrollTop = next.offsetTop - list.current.offsetTop - next.offsetHeight;
  }, [season, current]);
  const state = (number: number) => (number < current ? 'is-seen' : number === current ? 'is-next' : 'is-ahead');
  return (
    <section className="fh-glass fh-episode-card">
      <h2 className="fh-panel-title"><LiveTvRounded />{progress ? progress.episode === null ? 'Alles gesehen' : `Staffel ${season}, Folge ${progress.episode}` : 'Noch nicht angefangen'}</h2>
      {seasons.length > 1 && <ChoiceChips scroll label="Staffel" value={String(season)} onChange={value => void goTo({ season: Number(value), episode: 1, together })} options={seasons.map(entry => ({ value: String(entry.number), label: `Staffel ${entry.number}` }))} />}
      {partner && progress && <SwitchRow title="Nur zusammen" note="Keiner schaut heimlich vor." checked={together} disabled={isPending} onChange={next => void goTo({ season, episode: progress.episode, together: next })} />}
      {progress?.episode && <Button variant="contained" startIcon={<CheckRounded />} disabled={isPending} onClick={seen}>Folge {progress.episode} gesehen</Button>}
      {!progress && <Button variant="contained" disabled={isPending} onClick={() => void goTo({ season: 1, episode: 1, together }, 'Los geht’s! Die Serie steht jetzt auf der Leinwand.')}>Wir fangen an</Button>}
      {progress && count > 0 && (
        <ol ref={list}>
          {Array.from({ length: count }, (_, index) => {
            const number = index + 1;
            const episode = episodes.find(entry => entry.number === number);
            const hidden = together && number > current;
            const note = number < current ? 'Gesehen' : number === current ? ['Als Nächstes', episode?.runtime && duration(episode.runtime)].filter(Boolean).join(' · ') : hidden ? 'Titel noch verdeckt' : episode?.runtime ? duration(episode.runtime) : '';
            return (
              <li key={number}>
                <ButtonBase className={state(number)} disabled={isPending} aria-current={number === current ? 'step' : undefined} aria-label={`Bei Folge ${number} weitermachen`} onClick={() => void goTo({ season, episode: number, together })}>
                  <span>{number}</span><span><b>{hidden ? '••••••••' : episode?.name || `Folge ${number}`}</b><small>{note}</small></span>{number < current && <CheckRounded />}
                </ButtonBase>
              </li>
            );
          })}
        </ol>
      )}
      {nextEpisode && <p className="fh-episode-news"><CalendarMonthOutlined /><span><b>Staffel {nextEpisode.season}{nextEpisode.episode > 1 ? `, Folge ${nextEpisode.episode}` : ''}</b> kommt am {formatDay(nextEpisode.date, { day: 'numeric', month: 'long' })}.</span></p>}
    </section>
  );
}
