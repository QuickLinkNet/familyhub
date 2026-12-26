/** Wann es heute losgehen könnte: ab 20:15 zur nächsten Viertelstunde, mit etwas Luft fürs Popcorn. */
export function suggestedStart(now: Date) {
  const primeTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20, 15);
  if (now.getTime() + 5 * 60_000 <= primeTime.getTime()) return primeTime;
  const quarter = 15 * 60_000;
  return new Date(Math.ceil((now.getTime() + 10 * 60_000) / quarter) * quarter);
}

export const endOf = (start: Date, minutes: number) => new Date(start.getTime() + minutes * 60_000);

export const clock = (moment: Date) => new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' }).format(moment);
