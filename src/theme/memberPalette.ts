export const memberColors: readonly string[] = [
  '#5F9A9A',
  '#6F9A7E',
  '#C98B6B',
  '#7A93AD',
  '#8F8A7E',
  '#9B7AA6',
  '#D4AD55',
  '#D98A8A'
] as const;

const legacyMap: Record<string, string> = {
  '#345b48': '#6F9A7E',
  '#d6855f': '#C98B6B',
  '#6c8ab8': '#7A93AD',
  '#8a7060': '#8F8A7E',
  '#6a7e3a': '#6F9A7E',
  '#9a6c8d': '#9B7AA6',
  '#d09a38': '#D4AD55',
  '#4c8c91': '#5F9A9A'
};

const canonicalNames: Record<string, string> = {
  emil: '#5F9A9A',
  kathrin: '#6F9A7E',
  manuel: '#C98B6B',
  nova: '#7A93AD',
  thea: '#8F8A7E'
};

export function resolveMemberColor(value: string | { name?: string | null; color?: string | null } | null | undefined) {
  const name = typeof value === 'string' ? '' : value?.name?.trim().toLowerCase() ?? '';
  const color = (typeof value === 'string' ? value : value?.color ?? '').trim().toLowerCase();
  const firstName = name.split(/\s+/)[0];
  if (firstName && canonicalNames[firstName]) return canonicalNames[firstName];
  if (memberColors.some(candidate => candidate.toLowerCase() === color)) return color.toUpperCase();
  if (legacyMap[color]) return legacyMap[color];
  if (color) return color;
  const seed = name || 'family';
  return memberColors[Array.from(seed).reduce((sum, char) => sum + char.charCodeAt(0), 0) % memberColors.length];
}
