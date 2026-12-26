/** Weiße Ecken und die rote Linie. */
export function ScanFrame() {
  return (
    <svg className="fh-scan-frame" viewBox="0 0 254 176" aria-hidden="true">
      <path className="is-corner" d="M4 46V30A26 26 0 0 1 30 4h18M206 4h18a26 26 0 0 1 26 26v16M250 130v16a26 26 0 0 1-26 26h-18M48 172H30a26 26 0 0 1-26-26v-16" />
      <path className="is-laser" d="M18 88h218" />
    </svg>
  );
}
