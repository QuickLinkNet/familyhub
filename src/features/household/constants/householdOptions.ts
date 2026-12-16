import type { HouseholdCategory, HouseholdRecurrence } from '../types/household';

/** Reihenfolge der Zimmer im Haus. */
export const householdCategories: Array<{ value: HouseholdCategory; label: string }> = [
  { value: 'LAUNDRY', label: 'Wäsche' },
  { value: 'PETS', label: 'Tiere' },
  { value: 'CLEANING', label: 'Putzen' },
  { value: 'PLANTS', label: 'Pflanzen' },
  { value: 'TRASH', label: 'Müll' },
  { value: 'OTHER', label: 'Sonstiges' },
];

export const householdRecurrences: Array<{ value: HouseholdRecurrence; label: string }> = [
  { value: 'ONCE', label: 'Einmalig' },
  { value: 'DAILY', label: 'Täglich' },
  { value: 'WEEKLY', label: 'Wöchentlich' },
  { value: 'BIWEEKLY', label: 'Alle zwei Wochen' },
  { value: 'MONTHLY', label: 'Monatlich' },
];

export const categoryLabel = (category: HouseholdCategory) => householdCategories.find(option => option.value === category)?.label ?? 'Sonstiges';
export const recurrenceLabel = (recurrence: HouseholdRecurrence) => householdRecurrences.find(option => option.value === recurrence)?.label ?? recurrence;
