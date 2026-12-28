import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useNow } from '../../../hooks/useNow';
import { firstName } from '../../../utils/callName';
import type { ScannerOverview } from '../types/scan';
import { ProductPicture } from './ProductPicture';

const visibleMs = 2 * 60_000;

interface LiveScanCardProps {
  live: ScannerOverview['live'];
  /** Wer gerade zuschaut. Am eigenen Handy braucht niemand die Karte über sich selbst. */
  viewerId: string | undefined;
}

/** „Paul scannt gerade“, mit den letzten vier Produkten. Zwei Minuten nach dem letzten Piep ist die Karte weg. */
export function LiveScanCard({ live, viewerId }: LiveScanCardProps) {
  const now = useNow(10_000);
  if (!live || !live.products.length) return null;
  const age = now.getTime() - new Date(live.at).getTime();
  if (age > visibleMs) return null;
  const { member, products } = live;
  return (
    <section className={`fh-live-scan${member.id === viewerId ? ' is-own' : ''}`} aria-live="polite">
      <header>
        <MemberAvatar name={member.name} color={member.color} />
        <div><h2>{firstName(member.name)} scannt gerade</h2><p>{products[0].name}, {age < 60_000 ? 'gerade eben' : 'vor einer Minute'}</p></div>
      </header>
      <div className="fh-live-scan-row">{[...products].reverse().map(product => <ProductPicture key={product.code} product={product} category={product.category} />)}</div>
    </section>
  );
}
