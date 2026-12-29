/** Betrag in Golfmünzen. */
export function Coins({ amount, plus = false }: { amount: number; plus?: boolean }) {
  return <span className="golf-coins"><i aria-hidden="true" /><span>{plus ? '+' : ''}{amount}</span><span className="fh-visually-hidden"> Münzen</span></span>;
}
