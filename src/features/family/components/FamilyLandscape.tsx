interface FamilyLandscapeProps {
  width: number;
  height: number;
  ground: number;
  /** Höhe eines Erwachsenen. Bei mehr Platz wächst nur der Himmel. */
  scale: number;
}

/** Hügel, Haus und Bäume hinter der Familie. */
export function FamilyLandscape({ width, height, ground, scale }: FamilyLandscapeProps) {
  const unit = scale / 313.6;
  const house = unit * (width < 600 ? 0.82 : 1);
  const land = `translate(0 ${height - 560 * unit}) scale(${width / 1124} ${unit})`;
  return (
    <>
      <rect width={width} height={height} className="fh-portrait-sky" />
      <circle cx={width * 0.9} cy={ground - scale * 0.86} r={scale * 0.125} className="fh-portrait-sun" />
      <g transform={land}>
        <path className="fh-portrait-hill is-far" d="M0 330Q160 220 330 290T640 240T900 190Q1030 170 1124 240V560H0z" />
        <path className="fh-portrait-hill is-middle" d="M0 390Q220 310 460 350T860 290Q1010 270 1124 320V560H0z" />
      </g>
      <g transform={`translate(${width / 2 - 150 * house} ${ground - 345 * house}) scale(${house})`}>
        <path className="fh-portrait-chimney" d="M222 40h30v56h-30z" />
        <path className="fh-portrait-wall" d="M18 130h264v215H18z" />
        <path className="fh-portrait-roof" d="M-14 138L150 14l164 124q6 12-10 12H-4q-16 0-10-12z" />
        <path className="fh-portrait-window" d="M40 172h62v58H40zM198 172h62v58h-62zM167 104a17 17 0 1 1-34 0 17 17 0 1 1 34 0z" />
        <path className="fh-portrait-bars" d="M71 172v58M40 201h62M229 172v58M198 201h62" />
        <path className="fh-portrait-door" d="M122 216a28 28 0 0 1 56 0v124h-56z" />
      </g>
      <g transform={land}>
        <path className="fh-portrait-hill is-near" d="M0 442Q260 400 560 414T1124 402V560H0z" />
        <path className="fh-portrait-trees" d="M40 440l34-92 34 92zM48 400l26-74 26 74zM1030 420l38-104 38 104zM1039 374l29-84 29 84zM985 424l24-64 24 64zM990 396l19-52 19 52z" />
      </g>
    </>
  );
}

/** Umrisse, solange noch niemand eingetragen ist. */
export function GhostFigures({ width, ground, scale }: Omit<FamilyLandscapeProps, 'height'>) {
  return (
    <>
      {[[0.2, 1], [0.365, 0.8], [0.5, 0.54], [0.625, 0.68], [0.79, 0.95]].map(([at, share]) => {
        const x = width * at;
        const top = ground - scale * share;
        return (
          <g key={at} className="fh-portrait-ghost">
            <path d={`M${x - scale * 0.13} ${ground}Q${x - scale * 0.16} ${top + scale * 0.25} ${x} ${top + scale * 0.25}Q${x + scale * 0.16} ${top + scale * 0.25} ${x + scale * 0.13} ${ground}z`} />
            <circle cx={x} cy={top + scale * 0.118} r={scale * 0.11} />
          </g>
        );
      })}
    </>
  );
}
