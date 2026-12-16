import { AcUnitRounded, CloudRounded, NightsStayRounded, ThunderstormRounded, WbSunnyRounded } from '@mui/icons-material';
import { createSvgIcon } from '@mui/material';

/** Wolke mit Tropfen, fehlt im Material-Satz. */
const RainIcon = createSvgIcon(<><path d="M19.35 7.04A7.49 7.49 0 0 0 5.35 5.04 5.994 5.994 0 0 0 6 16h13a5 5 0 0 0 .35-8.96z" transform="translate(1.2 .6) scale(.9)" /><path d="M8 17.5 6.8 21M12.6 17.5 11.4 21M17.2 17.5 16 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>, 'Rain');

export function WallWeatherIcon({ code, isDay = true, fontSize = 54 }: { code: number; isDay?: boolean; fontSize?: number }) {
  const sx = { fontSize };
  if (code === 0) return isDay ? <WbSunnyRounded sx={sx} /> : <NightsStayRounded sx={sx} />;
  if (code <= 3 || code === 45 || code === 48) return <CloudRounded sx={sx} />;
  if (code >= 71 && code <= 77) return <AcUnitRounded sx={sx} />;
  if (code >= 95) return <ThunderstormRounded sx={sx} />;
  return <RainIcon sx={sx} />;
}

export function weatherLabel(code: number) {
  if (code === 0) return 'Klar';
  if (code <= 3) return 'Bewölkt';
  if (code === 45 || code === 48) return 'Nebel';
  if (code >= 51 && code <= 67) return 'Regen';
  if (code >= 71 && code <= 77) return 'Schnee';
  if (code >= 80 && code <= 82) return 'Schauer';
  if (code >= 95) return 'Gewitter';
  return 'Wechselhaft';
}
