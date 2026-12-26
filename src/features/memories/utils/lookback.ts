import { parseDay } from '../../../utils/dates';
import type { MemoryEvent } from '../types/memory';

const toleranceMs = 3.5 * 86_400_000;

/** Wie viele Jahre liegt das Album zurück, wenn heute sein Jahrestag ist (±3 Tage, auch über Silvester)? Sonst 0. */
function yearsAgo(event: MemoryEvent, now: Date) {
  const date = parseDay(event.eventDate);
  return [now.getFullYear() + 1, now.getFullYear(), now.getFullYear() - 1]
    .filter(year => Math.abs(now.getTime() - new Date(year, date.getMonth(), date.getDate(), 12).getTime()) < toleranceMs)
    .map(year => year - date.getFullYear())
    .find(years => years > 0) ?? 0;
}

/** Album vom gleichen Tag eines früheren Jahres, sonst das neueste. Alben mit Bildern gehen vor. */
export function pickLookback(events: MemoryEvent[], now: Date) {
  const sorted = [...events].sort((a, b) => b.eventDate.localeCompare(a.eventDate));
  const anniversaries = sorted.filter(event => yearsAgo(event, now) > 0);
  const event = anniversaries.find(entry => entry.pictureIds.length) ?? anniversaries[0];
  if (event) {
    const years = yearsAgo(event, now);
    return { event, label: years === 1 ? 'Vor einem Jahr' : `Vor ${years} Jahren` };
  }
  return sorted[0] && { event: sorted[0], label: 'Zuletzt erlebt' };
}
