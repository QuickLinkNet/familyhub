import { BedtimeRounded, WbSunnyRounded } from '@mui/icons-material';
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { dayMinutes, durationLabel, spokenTime, toMinutes, toTime } from '../utils/dayTime';

interface QuietHoursDialProps {
  start: string;
  end: string;
  disabled: boolean;
  onChange: (change: { start?: string; end?: string }) => void;
}

const center = 130;
const step = 15;
const pointAt = (minutes: number, radius: number) => {
  const angle = (minutes / dayMinutes) * 2 * Math.PI - Math.PI / 2;
  return { x: center + Math.cos(angle) * radius, y: center + Math.sin(angle) * radius };
};

/** 24-Stunden-Uhr, Mitternacht oben. Der Bogen ist die Ruhezeit, beide Enden lassen sich ziehen. */
export function QuietHoursDial({ start, end, disabled, onChange }: QuietHoursDialProps) {
  const dial = useRef<SVGSVGElement>(null);
  const from = pointAt(toMinutes(start), 98);
  const to = pointAt(toMinutes(end), 98);
  const length = (toMinutes(end) - toMinutes(start) + dayMinutes) % dayMinutes;

  const knob = (key: 'start' | 'end', label: string, time: string, Icon: typeof BedtimeRounded) => {
    const { x, y } = key === 'start' ? from : to;
    const drag = (event: PointerEvent) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId) || !dial.current) return;
      const box = dial.current.getBoundingClientRect();
      const angle = Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) + Math.PI / 2;
      const next = toTime(Math.round(((angle / (2 * Math.PI)) * dayMinutes) / step) * step);
      if (next !== time) onChange({ [key]: next });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const by = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 60, PageDown: -60 }[event.key];
      if (!by || disabled) return;
      event.preventDefault();
      onChange({ [key]: toTime(toMinutes(time) + by) });
    };
    return (
      <g
        className="fh-dial-knob"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-disabled={disabled}
        aria-valuemin={0}
        aria-valuemax={dayMinutes - step}
        aria-valuenow={toMinutes(time)}
        aria-valuetext={spokenTime(time)}
        transform={`translate(${x} ${y})`}
        onPointerDown={event => { if (!disabled) event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={drag}
        onKeyDown={onKeyDown}
      >
        <circle className="fh-dial-touch" r="28" />
        <circle className="fh-dial-button" r="18" />
        <Icon x="-10" y="-10" width="20" height="20" />
      </g>
    );
  };

  return (
    <div className={`fh-dial${disabled ? ' is-off' : ''}`}>
      <svg ref={dial} viewBox="0 0 260 260">
        <circle className="fh-dial-day" cx={center} cy={center} r="98" />
        {length > 0 && <path className="fh-dial-quiet" d={`M${from.x} ${from.y}A98 98 0 ${length > dayMinutes / 2 ? 1 : 0} 1 ${to.x} ${to.y}`} />}
        {[0, 6, 12, 18].map(hour => {
          const { x, y } = pointAt(hour * 60, 66);
          return <text key={hour} x={x} y={y + 5} textAnchor="middle" aria-hidden="true">{hour}</text>;
        })}
        {knob('start', 'Beginn der Ruhezeit', start, BedtimeRounded)}
        {knob('end', 'Ende der Ruhezeit', end, WbSunnyRounded)}
      </svg>
      <p><b>{durationLabel(start, end)}</b><small>{length === 60 ? 'Stunde' : 'Stunden'}</small></p>
    </div>
  );
}
