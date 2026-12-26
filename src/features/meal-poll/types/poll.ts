import type { MealType } from '../../meals/types/meal';

export interface MealSlot { date: string; mealType: MealType; }
export interface PollStartInput extends MealSlot { /** Einkaufsliste für die Zutaten, sonst bleibt der Einkauf, wie er ist. */ listId: string | null; }

/** „Was essen wir?“ Fremde Stimmen stehen erst nach dem Treffer in `fans` und `runnersUp`. */
export interface MealPoll extends PollStartInput {
  id: string;
  cards: string[];
  startedBy: string;
  createdAt: string;
  /** Nur die eigenen Stimmen. */
  votes: { recipeId: string; wants: boolean }[];
  swiped: { memberId: string; count: number }[];
  /** Alle sind fertig, oder ein Elternteil hat ausgezählt. */
  over: boolean;
  tie: string[];
  winnerId: string | null;
  /** Aus, wenn die Mahlzeit inzwischen anders belegt ist. */
  planned: boolean;
  addedCount: number;
  leftOut: string[];
  fans: string[];
  runnersUp: { recipeId: string; votes: number }[];
}
