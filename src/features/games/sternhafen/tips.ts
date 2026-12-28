/** So oft hilft die Glühbirne pro Runde. Eine Runde beginnt mit dem Level oder mit „Level neu starten“. */
export const tipsPerRound = 2;

export const tipsLeft = (used = 0) => Math.max(0, tipsPerRound - used);

/** Verbrauchte Tipps je Level aus dem Spielstand. Unbrauchbare Einträge zählen als „noch keiner“. */
export function readUsedTips(stored: unknown, levelCount: number): Record<number, number> {
  const used: Record<number, number> = {};
  if (typeof stored !== 'object' || stored === null) return used;
  for (const [level, count] of Object.entries(stored)) {
    const index = Number(level);
    if (!Number.isInteger(index) || index < 0 || index >= levelCount) continue;
    if (Number.isInteger(count) && count > 0) used[index] = Math.min(count, tipsPerRound);
  }
  return used;
}
