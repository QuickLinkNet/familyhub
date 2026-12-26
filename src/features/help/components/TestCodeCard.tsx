import { ConfettiBurst } from '../../../components/atoms/ConfettiBurst';
import { Barcode } from '../../scanner/components/Barcode';
import { useScannerOverview } from '../../scanner/hooks/useScanner';
import { testCode } from '../../scanner/utils/codes';

/** Der Probe-Code. Sobald ihn ein Handy wirklich gelesen hat, jubelt die Karte. */
export function TestCodeCard() {
  const isTested = Boolean(useScannerOverview(2_000).data?.testedAt);
  return (
    <section className={`fh-test-code${isTested ? ' is-tested' : ''}`} aria-live="polite">
      <Barcode code={testCode} />
      <div>
        <em>{isTested ? 'Piep!' : 'Halt drauf!'}</em>
        <h3>{isTested ? 'Dein Scanner läuft.' : 'Das ist der Probe-Code.'}</h3>
        <p>{isTested ? 'Ab jetzt reicht die leere Packung.' : 'Er landet nicht auf der Liste.'}</p>
      </div>
      {isTested && <ConfettiBurst variant="rain" />}
    </section>
  );
}
