/** Ein Umschlag mit Siegel, oben schaut ein gezeichnetes Foto heraus. */
export function LetterPicture() {
  return (
    <svg className="fh-door-picture is-letter" viewBox="0 0 250 160" aria-hidden="true">
      <g transform="rotate(-5 120 60)">
        <rect x="52" y="4" width="130" height="100" rx="5" fill="var(--letter-photo)" stroke="var(--letter-photo-edge)" />
        <rect x="61" y="13" width="112" height="72" rx="3" fill="var(--letter-sky)" />
        <path d="M61 85l34-36 26 24 18-16 34 28z" fill="var(--letter-hill)" />
        <circle cx="148" cy="33" r="9" fill="var(--house-brass)" />
      </g>
      <path d="M20 64l105 62 105-62v80a10 10 0 0 1-10 10H30a10 10 0 0 1-10-10z" fill="var(--letter-paper)" />
      <path d="M24 151l84-50M226 151l-84-50" stroke="var(--letter-fold)" strokeWidth="3" />
      <circle cx="125" cy="118" r="25" fill="var(--letter-seal)" />
      <circle cx="125" cy="118" r="19" fill="none" stroke="var(--house-ink)" strokeOpacity=".35" strokeWidth="2" />
      <rect x="115" y="115" width="20" height="15" rx="4" fill="var(--house-ink)" />
      <path d="M119 115v-4a6 6 0 0 1 12 0v4" fill="none" stroke="var(--house-ink)" strokeWidth="3" />
    </svg>
  );
}
