import type { WallPresentation } from '../types/wallPresentation';
import { WallWeatherIcon, weatherLabel } from './WallWeatherIcon';

/** Temperatur und Wetterlage, nur wenn Wetter eingerichtet ist. */
export function WeatherChip({ presentation }: { presentation?: WallPresentation }) {
  const weather = presentation?.weatherEnabled ? presentation.weather : null;
  if (!weather) return null;
  return (
    <span className="fh-weather-chip">
      <WallWeatherIcon code={weather.weatherCode} isDay={weather.isDay} fontSize={22} />
      <strong>{Math.round(weather.temperature)}°</strong> {weatherLabel(weather.weatherCode)}
    </span>
  );
}
