import { trailFormats, type TrailFormat } from '../utils/trail';

/** Hügel, Haus, Bäume und der Weg. `share` ist der gegangene Anteil von 0 bis 1. */
export function GoalLandscape({ format, share }: { format: TrailFormat; share: number }) {
  const { width, height, stroke, path } = trailFormats[format];
  return (
    <svg className="fh-land" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <rect width={width} height={height} className="is-sky" />
      <circle cx={width * 0.17} cy={height * 0.2} r={format === 'wide' ? 38 : 20} className="is-sun" />
      <g transform={`scale(${width / 1020} ${height / 450})`}>
        <g className="is-cloud">
          <path d="M300 78q8-22 32-20 12-20 36-12 18-12 30 8 24 0 24 24z" />
          <path d="M60 150q6-14 22-12 10-14 26-8 18 0 18 20z" opacity=".7" />
        </g>
        <path className="is-hill-1" d="M0 250Q130 150 290 210T560 160T800 60Q900 10 1020 90V450H0z" />
        <path className="is-hill-2" d="M0 310Q180 230 400 270T760 170Q900 130 1020 190V450H0z" />
        <path className="is-hill-3" d="M0 360Q240 300 470 340T1020 270V450H0z" />
        <path className="is-hill-4" d="M0 420Q300 360 620 400T1020 360V450H0z" />
        <g className="is-tree">
          <path d="M120 330l22-52 22 52zM124 306l18-44 18 44z" />
          <path d="M168 344l18-42 18 42zM172 324l14-34 14 34z" />
          <path d="M520 258l17-40 17 40zM524 240l13-32 13 32z" />
          <path d="M930 300l24-58 24 58zM935 274l19-46 19 46z" />
          <path d="M470 420l20-46 20 46zM474 398l16-38 16 38z" />
          <path d="M878 396l18-42 18 42zM882 376l14-34 14 34z" />
        </g>
        <path className="is-wall" d="M256 300h46v30h-46z" />
        <path className="is-roof" d="M248 302l31-26 31 26z" />
        <path className="is-door" d="M272 314h14v16h-14z" />
      </g>
      <path d={path} className="is-way" strokeWidth={stroke} />
      {share > 0 && <path d={path} className="is-walked" pathLength={100} strokeWidth={stroke} strokeDasharray={`${share * 100} 200`} />}
    </svg>
  );
}
