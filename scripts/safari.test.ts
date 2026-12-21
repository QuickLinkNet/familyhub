import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateProgress, chapterAvailable, chapters, replayMission, type Mission, type Sprite } from '../src/features/games/safari/safariData.ts';

function solvable(mission: Mission) {
  const available = new Map<Sprite, number>();
  for (const option of mission.options) available.set(option, (available.get(option) ?? 0) + 1);
  for (const slot of mission.slots.filter(slot => !slot.filled)) {
    const count = available.get(slot.sprite) ?? 0;
    assert.ok(count > 0, `Missing ${slot.sprite} in ${mission.voice}`);
    available.set(slot.sprite, count - 1);
  }
}

test('all twenty authored missions and replay variants can be completed', () => {
  assert.equal(chapters.reduce((sum, chapter) => sum + chapter.missions.length, 0), 20);
  for (const chapter of chapters) {
    for (const mission of chapter.missions) {
      solvable(mission);
      for (let attempt = 0; attempt < 10; attempt++) solvable(replayMission(mission));
    }
  }
});

test('chapter order, star values and unlock thresholds agree', () => {
  let progress = calculateProgress([]);
  for (const chapter of chapters) {
    assert.equal(chapterAvailable(progress, chapter.id), true);
    if (chapter.id < 6) assert.equal(chapterAvailable(progress, chapters[chapter.id].id), false);
    progress = calculateProgress([...progress.completed, chapter.id, chapter.id]);
    assert.equal(progress.stars, [1, 2, 3, 4, 6, 8][chapter.id - 1]);
    assert.deepEqual(progress.unlockedGames, progress.stars >= 6 ? ['memory', 'balloons'] : progress.stars >= 3 ? ['memory'] : []);
  }
});
