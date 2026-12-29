/** Spiele, die sich Kinder erst verdienen. Dieselbe Liste prüft der Server (`GameAccessService::EARNED`). */
export const earnedGames = { golf: { title: 'Windinsel Golf', symbol: '⛳' } } as const;

export type EarnedGame = keyof typeof earnedGames;

export const earnedGameNames = Object.keys(earnedGames) as EarnedGame[];
