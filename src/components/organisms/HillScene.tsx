import { Box } from '@mui/material';

interface HillSceneProps {
  /** Die kleine Hütte steht nur beim Login. */
  cottage?: boolean;
  className?: string;
}

/** Hügellandschaft hinter allen Seiten ohne Navigation. Reine Dekoration. */
export function HillScene({ cottage = false, className }: HillSceneProps) {
  return <Box className={`fh-scene fh-login-scene${className ? ` ${className}` : ''}`} aria-hidden="true">
    <svg className="fh-login-landscape" viewBox="0 0 1600 560" preserveAspectRatio="xMidYMax slice">
      <path d="M0 250C180 170 360 200 520 160S860 90 1040 150 1380 120 1600 170V560H0z" fill="var(--fh-login-hill-1)" />
      <path d="M0 330C200 270 380 300 560 260S900 230 1100 270 1420 240 1600 280V560H0z" fill="var(--fh-login-hill-2)" />
      <rect x="0" y="230" width="1600" height="120" fill="var(--fh-login-mist)" />
      <g fill="var(--fh-login-hill-3)"><path d="M120 330l26-70 26 70z" /><path d="M160 336l20-52 20 52z" /><path d="M1380 300l28-80 28 80z" /><path d="M1430 306l22-60 22 60z" /><path d="M1340 312l18-46 18 46z" /></g>
      <path d="M0 410C220 360 420 390 640 360S1000 330 1240 360 1480 350 1600 370V560H0z" fill="var(--fh-login-hill-3)" />
      {cottage && <g transform="translate(1110 286)">
        <path d="M0 70V34L48 4l48 30v36z" fill="var(--fh-login-house)" />
        <path d="M-10 38L48-4l58 42" fill="none" stroke="var(--fh-login-roof)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <rect className="fh-login-window" x="14" y="38" width="20" height="18" rx="2" /><rect className="fh-login-window" x="62" y="38" width="20" height="18" rx="2" />
        <rect x="40" y="44" width="16" height="26" rx="2" fill="var(--fh-login-roof)" /><rect x="74" y="-2" width="10" height="20" fill="var(--fh-login-roof)" />
      </g>}
      <g fill="var(--fh-login-hill-4)"><circle cx="300" cy="380" r="36" /><circle cx="340" cy="370" r="44" /><rect x="334" y="400" width="8" height="40" /><circle cx="1500" cy="350" r="40" /><rect x="1496" y="378" width="8" height="40" /></g>
      <path d="M0 470C260 430 520 460 800 440S1300 420 1600 450V560H0z" fill="var(--fh-login-hill-4)" />
      <g fill="var(--fh-login-dots)"><circle cx="160" cy="480" r="6" /><circle cx="182" cy="492" r="5" /><circle cx="1360" cy="470" r="6" /><circle cx="1384" cy="480" r="5" /><circle cx="720" cy="486" r="4" /></g>
    </svg>
    <svg className="fh-login-branch" viewBox="0 0 360 300">
      <path d="M-10 40C80 60 150 90 230 160" fill="none" stroke="var(--fh-login-branch)" strokeWidth="5" strokeLinecap="round" />
      <g fill="var(--fh-login-butter)"><ellipse cx="60" cy="40" rx="22" ry="11" transform="rotate(-20 60 40)" /><ellipse cx="110" cy="82" rx="20" ry="10" transform="rotate(30 110 82)" /><ellipse cx="160" cy="96" rx="22" ry="11" transform="rotate(-10 160 96)" /><ellipse cx="205" cy="140" rx="18" ry="9" transform="rotate(40 205 140)" /></g>
      <g fill="var(--fh-login-sage)"><ellipse cx="88" cy="38" rx="20" ry="10" transform="rotate(25 88 38)" /><ellipse cx="135" cy="66" rx="20" ry="10" transform="rotate(-30 135 66)" /><ellipse cx="185" cy="118" rx="20" ry="10" transform="rotate(15 185 118)" /><ellipse cx="40" cy="70" rx="18" ry="9" transform="rotate(10 40 70)" /></g>
    </svg>
    <Box className="fh-login-grain" />
  </Box>;
}
