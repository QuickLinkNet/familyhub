import type { Reward, RewardRequest } from '../types/reward';

export const starsLabel = (count: number) => `${count.toLocaleString('de-DE')} ${count === 1 ? 'Stern' : 'Sterne'}`;

/** Der nächste Wunsch ist der billigste, der noch nicht bezahlbar ist. */
export const nextWish = (rewards: Reward[], points: number) =>
  rewards.filter(reward => reward.costPoints > points).sort((a, b) => a.costPoints - b.costPoints)[0] ?? null;

/** „Paul braucht dafür noch 8 Sterne, Lina noch 22. Ida hat schon genug.“ */
export function savingForecast(people: { member: { name: string }; points: number }[], cost: number) {
  const missing = people.filter(person => person.points < cost);
  const enough = people.filter(person => person.points >= cost).map(person => person.member.name);
  const sentences = [];
  if (missing.length) sentences.push(`${missing.map(({ member, points }, index) => (index === 0 ? `${member.name} braucht dafür noch ${starsLabel(cost - points)}` : `${member.name} noch ${cost - points}`)).join(', ')}.`);
  if (enough.length) sentences.push(`${enough.join(' und ')} ${enough.length === 1 ? 'hat' : 'haben'} schon genug.`);
  return sentences.join(' ');
}

/** Füllstand des Sternenglases: bis zum nächsten Wunsch, ohne Regal bis 50 Sterne. */
export function jarShare(rewards: Reward[], points: number) {
  const wish = nextWish(rewards, points);
  if (wish) return Math.max(0, points) / wish.costPoints;
  return rewards.length ? 1 : Math.min(1, points / 50);
}

/** Sterne, die offene Anfragen eines Kindes schon vormerken, bis Eltern entscheiden. */
export const reservedPoints = (requests: RewardRequest[], memberId: string) =>
  requests.filter(request => request.status === 'PENDING' && request.member.id === memberId).reduce((sum, request) => sum + request.reward.costPoints, 0);
