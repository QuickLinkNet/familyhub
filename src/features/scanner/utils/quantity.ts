/** „2 Stück“ lässt sich zählen, „500 g“ nicht. */
export function countable(quantity: string | null): { count: number; unit: string } | null {
  if (!quantity?.trim()) return { count: 1, unit: 'Stück' };
  const [, count, unit = 'Stück'] = /^(\d{1,3})(?:\s*(\p{L}[\p{L}.]*))?$/u.exec(quantity.trim()) ?? [];
  return count && !/^(g|kg|mg|ml|cl|dl|l|el|tl)$/i.test(unit) ? { count: Number(count), unit } : null;
}
