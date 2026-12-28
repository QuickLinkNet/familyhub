/** Zweige als weicher Schatten auf einer Wand. Form und Lage sind fest, damit nichts springt. */
function twig(x: number, y: number, angle: number, leaves: number, size: number, next: () => number) {
  const shapes = Array.from({ length: leaves }, (_, index) => {
    const turn = (index % 2 ? 1 : -1) * (38 + next() * 26);
    const tip = (44 + next() * 12) * size;
    return { turn, tip, left: index * 21 * size, top: Math.sin(index / 3) * 9 };
  });
  return (
    <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M-30 0C40 6 90 -4 ${leaves * 21 * size} 4`} fill="none" stroke="currentColor" strokeWidth={3 * size} />
      {shapes.map(({ turn, tip, left, top }) => (
        <path key={left} transform={`translate(${left} ${top}) rotate(${turn})`} d={`M0 0C${13 * size} ${-10 * size} ${34 * size} ${-9 * size} ${tip} 0C${34 * size} ${9 * size} ${13 * size} ${10 * size} 0 0z`} />
      ))}
    </g>
  );
}

function steadyRandom(seed: number) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

const next = steadyRandom(4711);
const twigs = [twig(420, 40, 158, 13, 1, next), twig(430, 190, 172, 9, .9, next), twig(-40, 470, -24, 7, .85, next), twig(300, -30, 118, 9, .9, next)];

export function LeafShadow() {
  return <svg className="fh-fd-leaves" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice" fill="currentColor" aria-hidden="true">{twigs}</svg>;
}
