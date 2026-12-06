import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SR_INTERVALS,
  REVIEW_QUEUE_KEY,
  cleanQueue,
  recordCard,
  dropCard,
  cardOf,
  dueCardIds,
  queueStats,
  daysUntil,
  stageIntervalDays,
} from '../src/data/spacedRepetition.js';

const DAY = 86400000;
const NOW = Date.UTC(2026, 11, 1, 9, 0, 0);

test('wrong answers resurface the next day, hard marks in three days', () => {
  const afterWrong = recordCard({}, 'quiz:dolasim:d1', 'again', NOW);
  assert.deepEqual(afterWrong['quiz:dolasim:d1'], { stage: 0, due: NOW + 1 * DAY });
  const afterHard = recordCard({}, 'quiz:dolasim:d1', 'hard', NOW);
  assert.deepEqual(afterHard['quiz:dolasim:d1'], { stage: 0, due: NOW + 3 * DAY });
});

test('the ladder walks 1 → 3 → 7 → 14 → 30 and stays at the top', () => {
  let queue = recordCard({}, 'q', 'again', NOW);
  queue = recordCard(queue, 'q', 'good', NOW + DAY);
  assert.equal(queue.q.stage, 1);
  assert.equal(queue.q.due, NOW + DAY + 3 * DAY);
  queue = recordCard(queue, 'q', 'good', queue.q.due);
  assert.equal(queue.q.stage, 2);
  assert.equal(queue.q.due, 2 * NOW + DAY + 3 * DAY + 7 * DAY - NOW);
  queue = recordCard(queue, 'q', 'good', queue.q.due);
  assert.equal(queue.q.stage, 3);
  queue = recordCard(queue, 'q', 'good', queue.q.due);
  assert.equal(queue.q.stage, 4);
  const top = queue.q.due;
  queue = recordCard(queue, 'q', 'good', queue.q.due);
  assert.equal(queue.q.stage, 4);
  assert.equal(queue.q.due, top + 30 * DAY);
  assert.deepEqual(SR_INTERVALS, [1, 3, 7, 14, 30]);
});

test('a correct answer alone never enters the queue', () => {
  const queue = recordCard({}, 'quiz:temel:t1', 'good', NOW);
  assert.deepEqual(queue, {});
});

test('a hard mark does not push the stage forward', () => {
  let queue = recordCard({}, 'q', 'again', NOW);
  queue = recordCard(queue, 'q', 'good', NOW + DAY);
  const stageBefore = queue.q.stage;
  queue = recordCard(queue, 'q', 'hard', NOW + 2 * DAY);
  assert.equal(queue.q.stage, Math.min(stageBefore, 0));
  assert.equal(queue.q.due, NOW + 2 * DAY + 3 * DAY);
});

test('cleanQueue drops malformed entries instead of producing NaN dates', () => {
  const cleaned = cleanQueue({
    good: { stage: 1, due: NOW },
    badStage: { stage: 9, due: NOW },
    badDue: { stage: 0, due: 'yesterday' },
    infinite: { stage: 0, due: Infinity },
    notAnObject: 'x',
  });
  assert.deepEqual(Object.keys(cleaned), ['good']);
  assert.deepEqual(cleanQueue('garbage'), {});
});

test('due cards come back oldest first and the stats split due and scheduled', () => {
  let queue = recordCard({}, 'b', 'again', NOW - 2 * DAY);
  queue = recordCard(queue, 'a', 'again', NOW - 3 * DAY);
  queue = recordCard(queue, 'c', 'hard', NOW - DAY / 2);
  assert.deepEqual(dueCardIds(queue, NOW), ['a', 'b']);
  const stats = queueStats(queue, NOW);
  assert.equal(stats.due, 2);
  assert.equal(stats.scheduled, 1);
  assert.equal(stats.total, 3);
});

test('dropCard, cardOf and daysUntil round-trip', () => {
  let queue = recordCard({}, 'q', 'hard', NOW);
  assert.equal(daysUntil(cardOf(queue, 'q').due, NOW), 3);
  assert.equal(daysUntil(cardOf(queue, 'q').due, NOW + 3 * DAY), 0);
  assert.equal(daysUntil(undefined, NOW), 0);
  queue = dropCard(queue, 'q');
  assert.deepEqual(queue, {});
  assert.equal(cardOf(queue, 'q'), null);
  assert.equal(stageIntervalDays(0), 1);
  assert.equal(stageIntervalDays(99), 30);
});

test('unknown qualities leave the queue untouched', () => {
  const queue = { q: { stage: 1, due: NOW } };
  assert.deepEqual(recordCard(queue, 'q', 'magic', NOW), queue);
});

test('the storage key stays stable so upgrades do not lose the queue', () => {
  assert.equal(REVIEW_QUEUE_KEY, 'anatomi-review-queue-v1');
});
