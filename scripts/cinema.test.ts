import assert from 'node:assert/strict';
import test from 'node:test';
import type { CinemaTitle } from '../src/features/cinema/types/cinema.ts';
import { nextStep, runningSeries } from '../src/features/cinema/utils/episodes.ts';
import { suggestedStart } from '../src/features/cinema/utils/evening.ts';
import { commonRanking, moveEntry, ownRanking, waitingFor } from '../src/features/cinema/utils/ranking.ts';
import { buildReview, judgedTitles, seenTitles, yearTotals } from '../src/features/cinema/utils/review.ts';
import { duration, possessive, splitMatch } from '../src/features/cinema/utils/texts.ts';

const alex = { id: 'alex', name: 'Alex', color: '#C98B6B' };
const kim = { id: 'kim', name: 'Kim', color: '#9B7AA6' };
const duo = [alex, kim];
const title = (id: string, extra: Partial<CinemaTitle> = {}): CinemaTitle => ({
  id, kind: 'movie', title: id, status: 'wish', year: 2025, runtime: 100, genres: [], overview: null, poster: null, backdrop: null, trailer: null, ageRating: null,
  seasonCount: 0, nextEpisode: null, included: [], addedBy: 'alex', addedAt: '2026-12-01', seenAt: null, wishes: [], ratings: [], isRevealed: false, isUncovered: false,
  progress: null, commentCount: 0, ...extra,
});
const wished = (id: string, a: number, k: number, sort = 0, addedAt = '2026-12-01') => title(id, {
  addedAt, wishes: [{ memberId: 'alex', urgency: a, sort }, { memberId: 'kim', urgency: k, sort }].filter(wish => wish.urgency > 0),
});
const ids = (titles: { id: string }[]) => titles.map(entry => entry.id).join(' ');

test('Eigene Liste: erst Flammen, dann selbst gezogen', () => {
  assert.equal(ids(ownRanking([wished('a', 3, 1, 0), wished('b', 5, 1, 9), wished('c', 5, 1, 2), wished('d', 0, 4)], 'alex')), 'c b a');
});

test('Gemeinsame Liste: Summe, dann was beide wollen, dann die Plätze, dann der ältere Eintrag', () => {
  const list = [wished('halb', 5, 1), wished('beide', 3, 3), wished('top', 5, 5), wished('offen', 5, 0)];
  assert.equal(ids(commonRanking(list, duo)), 'top beide halb');
  assert.equal(ids(commonRanking([wished('hinten', 4, 4, 2), wished('vorn', 4, 4, 1)], duo)), 'vorn hinten');
  assert.equal(ids(commonRanking([wished('neu', 4, 4, 0, '2026-12-09'), wished('alt', 4, 4, 0, '2026-12-02')], duo)), 'alt neu');
  assert.equal(ids(waitingFor(list, 'kim')), 'offen');
});

test('Ziehen über eine Stufengrenze ändert die Stufe nur so weit wie nötig', () => {
  const list = [5, 5, 3, 1].map((urgency, index) => ({ id: 'abcd'[index], urgency }));
  const show = (entries: typeof list) => entries.map(entry => entry.id + entry.urgency).join(' ');
  assert.equal(show(moveEntry(list, 3, 0)), 'd5 a5 b5 c3');
  assert.equal(show(moveEntry(list, 0, 2)), 'b5 c3 a3 d1');
  assert.equal(show(moveEntry(list, 3, 2)), 'a5 b5 d3 c3');
  assert.equal(show(moveEntry(list, 1, 0)), 'b5 a5 c3 d1');
  assert.equal(moveEntry(list, 0, -1), list);
});

test('Nach der letzten Folge kommt die nächste Staffel oder das Ende', () => {
  const at = (season: number, episode: number | null, seasonEpisodes = 8, seasonCount = 2) => nextStep({
    seasonCount, progress: { season, episode, together: true, updatedAt: '', seasonEpisodes, episodeName: null, episodeRuntime: null },
  });
  assert.deepEqual(at(1, 5), { season: 1, episode: 6, together: true });
  assert.deepEqual(at(1, 8), { season: 2, episode: 1, together: true });
  assert.deepEqual(at(2, 8), { season: 2, episode: null, together: true });
  assert.equal(at(2, null), null);
  assert.deepEqual(at(1, 40, 0, 0), { season: 1, episode: 41, together: true });
  assert.equal(ids(runningSeries([title('film', { status: 'watching' }), title('serie', { kind: 'series', status: 'watching' })])), 'serie');
});

const seen = (id: string, a: number, k: number, extra: Partial<CinemaTitle> = {}) => title(id, {
  status: 'seen', isRevealed: true, isUncovered: true, seenAt: '2026-12-10', ratings: [{ memberId: 'kim', score: k, sentence: null }, { memberId: 'alex', score: a, sentence: null }], ...extra,
});

test('Rückblick: Geschmack, Tipps, Streitfall, Genres und Lieblinge', () => {
  const list = [
    seen('gut', 8, 9, { genres: ['Krimi'] }), seen('streit', 3, 9, { addedBy: 'kim', genres: ['Krimi'] }), seen('naja', 6, 6, { genres: ['Krimi', 'Drama'] }),
    seen('kims', 7, 10, { addedBy: 'kim' }), seen('alexs', 10, 5, { seenAt: '2025-03-01' }), title('offen', { status: 'seen' }), seen('verdeckt', 1, 1, { isUncovered: false }),
  ];
  const judged = judgedTitles(list, duo, 'movie');
  const review = buildReview(judged, duo)!;
  assert.equal(judged.length, 5);
  assert.equal(review.match, 40);
  assert.equal(review.dispute?.title.id, 'streit');
  assert.deepEqual(review.tips.map(tip => tip.count), [3, 2]);
  assert.equal(review.tips[1].average, 5);
  assert.deepEqual(review.genres.map(entry => entry.genre), ['Krimi']);
  assert.deepEqual([review.favourites.both, review.favourites.own, review.favourites.other].map(entry => entry.title.id), ['gut', 'alexs', 'kims']);
  assert.deepEqual(yearTotals(seenTitles(list, 'movie')), { year: '2026', count: 5, hours: 8 });
  assert.equal(buildReview(judged.slice(0, 4), duo), null);
  assert.equal(buildReview(judged, [alex]), null);
});

test('Uhrzeit und Texte', () => {
  const at = (hour: number, minute: number) => { const start = suggestedStart(new Date(2026, 11, 25, hour, minute)); return `${start.getHours()}:${start.getMinutes()}`; };
  assert.deepEqual([at(15, 0), at(20, 9), at(20, 11), at(21, 52)], ['20:15', '20:15', '20:30', '22:15']);
  assert.deepEqual([duration(52), duration(120), duration(102)], ['52 Min.', '2 Std.', '1 Std. 42']);
  assert.deepEqual([possessive('Jonas'), possessive('Miriam')], ['Jonas’', 'Miriams']);
  assert.deepEqual(splitMatch('Die Mondfähre', 'mond'), ['Die ', 'Mond', 'fähre']);
});
