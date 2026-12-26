import { eanBars } from '../utils/ean';

const quiet = 11;

/** Ein echter, scanbarer Strichcode mit den Ziffern darunter. */
export function Barcode({ code }: { code: string }) {
  return (
    <svg className="fh-barcode" viewBox="0 0 117 72" role="img" aria-label={`Strichcode ${code}`}>
      {eanBars(code).map(({ x, width, isGuard }) => <rect key={x} x={quiet + x} y="6" width={width} height={isGuard ? 56 : 50} />)}
      <text x="7" y="66">{code[0]}</text>
      <text x={quiet + 24} y="66" textLength="38">{code.slice(1, 7)}</text>
      <text x={quiet + 71} y="66" textLength="38">{code.slice(7)}</text>
    </svg>
  );
}
