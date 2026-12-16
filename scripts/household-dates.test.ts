import assert from 'node:assert/strict';
import test from 'node:test';
import { nextDueAfter } from '../src/features/household/utils/householdDates.ts';

const today = '2026-12-09';

test('the next due date starts at the scheduled day', () => {
  assert.equal(nextDueAfter({ nextDueDate: today, recurrence: 'WEEKLY' }, today), '2026-12-16');
  assert.equal(nextDueAfter({ nextDueDate: '2026-12-12', recurrence: 'BIWEEKLY' }, today), '2026-12-26');
});

test('overdue chores continue from today', () => {
  assert.equal(nextDueAfter({ nextDueDate: '2026-12-01', recurrence: 'DAILY' }, today), '2026-12-10');
});

test('monthly chores stay inside the next month', () => {
  assert.equal(nextDueAfter({ nextDueDate: '2027-01-31', recurrence: 'MONTHLY' }, today), '2027-02-28');
  assert.equal(nextDueAfter({ nextDueDate: '2026-12-31', recurrence: 'MONTHLY' }, today), '2027-01-31');
});

test('one-time chores do not return', () => {
  assert.equal(nextDueAfter({ nextDueDate: today, recurrence: 'ONCE' }, today), null);
});
