export interface MemberPaletteEntry {
  id: string;
  label: string;
  base: string;
  avatar: string;
  text: string;
  soft: string;
  night: string;
}

export const memberPalette: readonly MemberPaletteEntry[] = [
  { id: 'clay', label: 'Ton', base: '#C98B6B', avatar: '#C68564', text: '#A05D3A', soft: '#F3E3D8', night: '#E2A98C' },
  { id: 'plum', label: 'Pflaume', base: '#9B7AA6', avatar: '#9B7AA6', text: '#856191', soft: '#ECE3EF', night: '#C7AED0' },
  { id: 'sage', label: 'Salbei', base: '#6F9A7E', avatar: '#6F9A7E', text: '#53765F', soft: '#E2ECE5', night: '#A9CDB4' },
  { id: 'dove', label: 'Taube', base: '#7A93AD', avatar: '#7A93AD', text: '#56718C', soft: '#E3E9F0', night: '#B0C3D8' },
  { id: 'butter', label: 'Butter', base: '#D4AD55', avatar: '#B88E2F', text: '#876822', soft: '#F6ECD2', night: '#E7C98A' },
  { id: 'rose', label: 'Rose', base: '#D98A8A', avatar: '#D47B7B', text: '#A84848', soft: '#F6E0E0', night: '#EEB3B3' },
  { id: 'teal', label: 'See', base: '#5F9A9A', avatar: '#5F9A9A', text: '#497676', soft: '#DFEEEE', night: '#A3CFCF' },
  { id: 'stone', label: 'Stein', base: '#8F8A7E', avatar: '#8F8A7E', text: '#726E63', soft: '#EBE8E1', night: '#C3BEB2' }
] as const;

export const memberColors: readonly string[] = [
  '#5F9A9A', '#6F9A7E', '#C98B6B', '#7A93AD',
  '#8F8A7E', '#9B7AA6', '#D4AD55', '#D98A8A'
] as const;

const legacyMap: Record<string, string> = {
  '#345b48': '#6F9A7E',
  '#d6855f': '#C98B6B',
  '#5b7db1': '#7A93AD',
  '#9b6bb1': '#9B7AA6',
  '#cb8b33': '#D4AD55',
  '#c85c5c': '#D98A8A',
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
