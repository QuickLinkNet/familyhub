import assert from 'node:assert/strict';
import test from 'node:test';
import { localDate, nextLessonDate, nextSchoolDay } from '../src/features/school/utils/schoolDates.ts';

test('the next lesson date follows the matching weekly lesson', () => {
  assert.equal(localDate(nextLessonDate(new Date('2026-12-16T12:00:00'), [5])), '2026-12-18');
});

test('Friday through Sunday resolves the next Monday school day', () => {
  assert.equal(localDate(nextSchoolDay(new Date('2026-12-18T16:00:00'), [1])!.date), '2026-12-21');
  assert.equal(localDate(nextSchoolDay(new Date('2026-12-20T12:00:00'), [1])!.date), '2026-12-21');
});
