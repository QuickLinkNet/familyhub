import { WallWeatherIcon, weatherLabel } from '../../wall/components/WallWeatherIcon';
import type { DayWeather } from '../types/planner';

/** Wetterzeichen und Höchstwert. Tage ohne Vorhersage bleiben leer. */
export function DayWeatherMark({ weather, short = false }: { weather?: DayWeather; short?: boolean }) {
  if (!weather) return null;
  return (
    <span className="fh-day-weather" role="img" aria-label={`${weatherLabel(weather.weatherCode)}, ${Math.round(weather.temperatureMax)} Grad`}>
      <WallWeatherIcon code={weather.weatherCode} fontSize={short ? 18 : 20} />{!short && `${Math.round(weather.temperatureMax)}°`}
    </span>
  );
}
