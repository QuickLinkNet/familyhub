/** Handgezeichneter Zweig mit Sonne, reine Zierde. */
export function SprigAndSun() {
  return (
    <span className="fh-doodles" aria-hidden="true">
      <svg viewBox="0 0 130 40"><path d="M4 34C40 28 80 18 126 6" /><path d="M30 29c-2-8 3-14 11-15-1 8-5 13-11 15zM52 24c-2-9 4-15 12-16-1 9-6 14-12 16zM76 18c-1-9 5-14 13-14-2 8-7 13-13 14z" /></svg>
      <svg className="is-sun" viewBox="0 0 64 64"><circle cx="32" cy="32" r="12" /><path d="M32 10V4M32 60v-6M54 32h6M4 32h6M47 17l4-4M13 51l4-4M47 47l4 4M13 13l4 4" /></svg>
    </span>
  );
}
