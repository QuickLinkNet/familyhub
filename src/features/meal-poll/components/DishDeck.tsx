import { CloseRounded, EventOutlined, RestaurantRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import type { ReactNode } from 'react';
import { SwipeStack } from '../../../components/organisms/SwipeStack';
import { useSwipeDeck } from '../../../hooks/useSwipeDeck';
import type { FamilyMember } from '../../family/types/familyMember';
import type { MealRecipe } from '../../meals/types/meal';
import type { MealPoll } from '../types/poll';
import { slotName } from '../utils/slots';
import { DishCard } from './DishCard';
import { VoterRow } from './VoterRow';

interface DishDeckProps {
  poll: MealPoll;
  cards: MealRecipe[];
  members: FamilyMember[];
  now: Date;
  onVote: (recipeId: string, wants: boolean) => void;
  /** „Auszählen“ und „Abbrechen“ für Erwachsene. */
  adultActions: ReactNode;
}

/** Lecker nach rechts, heute nicht nach links. */
export function DishDeck({ poll, cards, members, now, onVote, adultActions }: DishDeckProps) {
  const deck = useSwipeDeck(cards, poll.votes.map(vote => vote.recipeId), onVote);
  const { top, stack, swipe: { decide } } = deck;
  const missing = members.filter(member => (poll.swiped.find(entry => entry.memberId === member.id)?.count ?? 0) < poll.cards.length);
  return (
    <div className="fh-dish-deck">
      <h1>Was essen wir?</h1>
      <p className="fh-table-pill"><EventOutlined />{slotName(poll, now)}</p>
      {top ? <>
        <SwipeStack deck={deck} words={{ yes: 'Lecker!', no: 'Heute nicht' }}>{recipe => <DishCard recipe={recipe} />}</SwipeStack>
        <p className="fh-visually-hidden" role="status">{top.title}, noch {stack.length} {stack.length === 1 ? 'Karte' : 'Karten'}</p>
        <div className="fh-dish-buttons">
          <IconButton className="is-no" aria-label={`${top.title}: heute nicht`} onClick={() => decide(false)}><CloseRounded /></IconButton>
          <IconButton className="is-yes" aria-label={`${top.title}: lecker`} onClick={() => decide(true)}><RestaurantRounded /></IconButton>
        </div>
      </> : (
        <div className="fh-table-card" role="status">
          <h2>Alle Karten durch!</h2>
          <p>{missing.length === 1 ? `Jetzt fehlt nur noch ${missing[0].name}.` : `Jetzt wischen noch ${missing.length} von euch.`}</p>
        </div>
      )}
      <VoterRow poll={poll} members={members} />
      {adultActions}
    </div>
  );
}
