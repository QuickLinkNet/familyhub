import { CheckRounded, LockOutlined, TuneRounded, type SvgIconComponent } from '@mui/icons-material';
import type { ReactNode } from 'react';
import type { HelpFrame, HelpPicture } from '../types/help';

const calendarBody = <><rect className="fh-sketch-frame" x="54" y="20" width="132" height="122" rx="13" /><path className="fh-sketch-frame" d="M54 46h132M86 12v16M154 12v16" /></>;

const frames: Record<HelpFrame, { drawing: ReactNode; iconY: number; radius: number; badgeX: number }> = {
  phone: { iconY: 73, radius: 25, badgeX: 156, drawing: <><rect className="fh-sketch-frame" x="88" y="10" width="64" height="134" rx="13" /><path className="fh-sketch-line" d="M110 134h20M100 28h40M100 116h26" /></> },
  desk: { iconY: 67, radius: 31, badgeX: 190, drawing: <><rect className="fh-sketch-frame" x="42" y="16" width="156" height="102" rx="11" /><path className="fh-sketch-frame" d="M104 120l-6 22h44l-6-22" /><path className="fh-sketch-line" d="M58 34h22M58 48h22M58 62h16" /></> },
  calendar: { iconY: 79, radius: 31, badgeX: 190, drawing: <>{calendarBody}<path className="fh-sketch-line" d="M70 62h14M70 80h14M70 124h14M156 62h14M156 80h14M156 124h14M100 124h14M128 124h14" /></> },
  sheet: { iconY: 79, radius: 31, badgeX: 190, drawing: <><path className="fh-sketch-frame" d="M68 12h78l28 28v102H68z" /><path className="fh-sketch-frame" d="M146 12v28h28" /><path className="fh-sketch-line" d="M84 32h40M84 124h64" /></> },
  server: { iconY: 79, radius: 31, badgeX: 190, drawing: <><rect className="fh-sketch-frame" x="50" y="18" width="140" height="56" rx="12" /><rect className="fh-sketch-frame" x="50" y="84" width="140" height="56" rx="12" /><path className="fh-sketch-line" d="M66 34h10M66 100h10M66 124h40" /></> },
};

function Symbol({ icon: Icon, x, y, size, className }: { icon: SvgIconComponent; x: number; y: number; size: number; className: string }) {
  return <Icon className={className} x={x - size / 2} y={y - size / 2} width={size} height={size} style={{ width: size, height: size }} />;
}

const Badge = ({ icon, x, y }: { icon: SvgIconComponent; x: number; y: number }) => <><circle className="fh-sketch-badge" cx={x} cy={y} r="20" /><Symbol className="fh-sketch-badge-icon" icon={icon} x={x} y={y} size={24} /></>;

const calendarPictures: Record<Extract<HelpPicture, string>, ReactNode> = {
  views: <>
    <rect className="fh-sketch-soft" x="66" y="56" width="108" height="18" rx="9" />
    <rect className="fh-sketch-strong" x="102" y="56" width="36" height="18" rx="9" />
    <path className="fh-sketch-label" d="M78 65h12M114 65h12M150 65h12" />
    <rect className="is-clay" x="68" y="84" width="16" height="24" rx="5" /><rect className="is-dove" x="90" y="94" width="16" height="34" rx="5" />
    <rect className="is-sage" x="112" y="84" width="16" height="18" rx="5" /><rect className="is-plum" x="134" y="100" width="16" height="28" rx="5" />
    <rect className="is-clay" x="156" y="84" width="16" height="30" rx="5" />
    <Badge icon={TuneRounded} x={196} y={70} />
  </>,
  people: <>
    <g className="is-faded"><circle className="is-clay" cx="74" cy="66" r="10" /><circle className="is-plum" cx="134" cy="66" r="10" /><circle className="is-dove" cx="164" cy="66" r="10" /><rect className="is-clay" x="68" y="90" width="30" height="15" rx="5" /><rect className="is-dove" x="140" y="112" width="32" height="15" rx="5" /></g>
    <circle className="is-sage" cx="104" cy="66" r="10" /><circle className="fh-sketch-ring" cx="104" cy="66" r="14.5" />
    <rect className="is-sage" x="104" y="90" width="68" height="15" rx="5" /><rect className="is-sage" x="68" y="112" width="64" height="15" rx="5" />
    <Badge icon={CheckRounded} x={196} y={70} />
  </>,
  private: <>
    <path className="fh-sketch-line" d="M68 62h30M68 130h44" />
    <rect className="fh-sketch-soft" x="68" y="74" width="104" height="42" rx="9" />
    <path className="fh-sketch-hatch" d="M78 108l26-26M98 108l26-26M118 108l26-26M138 108l26-26" />
    <Badge icon={LockOutlined} x={120} y={95} />
  </>,
};

/** Zeichnung eines Schritts: Rahmen, Symbol in der Mitte, kleine Marke am Rand. */
export function HelpScene({ picture }: { picture: HelpPicture }) {
  const frame = typeof picture === 'string' ? null : frames[picture.frame];
  return (
    <svg className="fh-help-sketch" viewBox="0 0 240 156" aria-hidden="true">
      <path className="fh-sketch-back" d="M24 92C12 44 62 4 122 8S236 44 222 96 168 152 112 150 34 138 24 92z" />
      <ellipse className="fh-sketch-shade" cx="120" cy="147" rx="66" ry="5" />
      {typeof picture === 'string' || !frame ? <>{calendarBody}{calendarPictures[picture as Extract<HelpPicture, string>]}</> : <>
        {frame.drawing}
        <circle className="fh-sketch-soft" cx="120" cy={frame.iconY} r={frame.radius} />
        <Symbol className="fh-sketch-icon" icon={picture.icon} x={120} y={frame.iconY} size={picture.frame === 'phone' ? 34 : 42} />
        <Badge icon={picture.badge} x={frame.badgeX} y={112} />
      </>}
    </svg>
  );
}
