import { apiAssetUrl } from '../../../services/apiClient';
import { formatDay } from '../../../utils/dates';
import { weatherLabel } from '../../wall/components/WallWeatherIcon';
import { useWallPresentation } from '../../wall/hooks/useWallPresentation';

/** Kleines Abbild der Wand, der Gruß ändert sich beim Tippen. */
export function WallPreview({ photoId, greeting, showWeather, now }: { photoId?: string; greeting: string; showWeather: boolean; now: Date }) {
  const weather = useWallPresentation().data?.weather;
  return (
    <figure className="fh-wall-preview" aria-label="Vorschau des Wandmodus">
      {photoId && <img src={apiAssetUrl(`/wall-photos/${photoId}`)} alt="" />}
      {showWeather && weather && <span>{Math.round(weather.temperature)}° {weatherLabel(weather.weatherCode)}</span>}
      <figcaption><b>{formatDay(now, { hour: '2-digit', minute: '2-digit' })}</b>{greeting}</figcaption>
    </figure>
  );
}
