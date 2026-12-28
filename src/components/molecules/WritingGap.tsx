import type { ComponentProps, CSSProperties } from 'react';

interface WritingGapProps extends Omit<ComponentProps<'input'>, 'value' | 'className' | 'style'> {
  value: string;
  /** Blass ergänzter Rest hinter dem Getippten. */
  rest: string;
}

/** Eine Lücke mitten im Satz, so breit wie der Text darin. Lange Texte werden kleiner statt abgeschnitten. */
export function WritingGap({ value, rest, ...input }: WritingGapProps) {
  const letters = Math.max(value.length + rest.length, 1);
  return (
    <span className="fh-gap" style={{ '--letters': letters } as CSSProperties}>
      <span className="fh-gap-size" aria-hidden="true"><i>{value}</i>{rest}</span>
      <input {...input} value={value} />
    </span>
  );
}
