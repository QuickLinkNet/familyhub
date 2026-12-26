import type { CinemaTitle, ProgressStep } from '../types/cinema';
import { nextStep } from '../utils/episodes';
import { useSetProgress } from './useCinema';
import { useCinemaRoom } from './useCinemaRoom';

/** Setzt, wo ihr in einer Serie seid. „Folge gesehen“ springt einfach weiter. */
export function useEpisodeStep(title: CinemaTitle) {
  const { run } = useCinemaRoom();
  const progress = useSetProgress();
  const goTo = (step: ProgressStep, success?: string) =>
    run(() => progress.mutateAsync({ id: title.id, step }), { success, failure: 'Der Stand konnte nicht gespeichert werden.' });
  const next = nextStep(title);
  const seen = () => {
    if (!next || !title.progress) return;
    const { season, episode } = title.progress;
    void goTo(next, next.episode === null ? `„${title.title}“ ist durch. Wie war’s?` : `Staffel ${season}, Folge ${episode} gesehen.`);
  };
  return { goTo, seen, next, isPending: progress.isPending };
}
