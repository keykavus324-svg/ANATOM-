import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  QUIZ_MODES,
  cleanHistory,
  weeklyActivity,
  accuracyByCategory,
} from '../src/data/quizProgress.js';
import { visualExamQuestions } from '../src/data/practice.js';
import { buildQuestion, isAnswerCorrect } from '../src/data/quiz.js';
import { parseExamScope, routeFromHash } from '../src/routing.js';

const DAY = 86400000;
const NOW = Date.UTC(2026, 11, 1, 9, 0, 0);

test('practical attempts are a first-class mode in the attempt history', () => {
  assert.ok(QUIZ_MODES.includes('practical'));
  const stored = cleanHistory([{ correct: 6, total: 10, at: NOW, mode: 'practical', setId: null, topics: [], sets: [] }]);
  assert.equal(stored[0].mode, 'practical');
});

test('weeklyActivity buckets the last seven days with totals and peak', () => {
  const history = cleanHistory([
    { correct: 8, total: 10, at: NOW, mode: 'set', setId: 'dolasim', topics: [], sets: [{ setId: 'dolasim', correct: 8, total: 10 }] },
    { correct: 4, total: 10, at: NOW - 2 * DAY, mode: 'exam', setId: null, topics: [], sets: [] },
    // outside the window: ignored
    { correct: 9, total: 10, at: NOW - 9 * DAY, mode: 'set', setId: 'temel', topics: [], sets: [{ setId: 'temel', correct: 9, total: 10 }] },
  ]);
  const week = weeklyActivity(history, NOW, 7);
  assert.equal(week.questions, 20);
  assert.equal(week.correct, 12);
  assert.equal(week.attempts, 2);
  assert.equal(week.days.length, 7);
  assert.equal(week.days[6].questions, 10);
  assert.equal(week.days[4].questions, 10);
  assert.equal(week.days[0].questions, 0);
  assert.equal(week.peak, 10);
  assert.equal(Math.round(week.accuracy * 100), 60);
});

test('empty history yields a null accuracy instead of NaN', () => {
  const week = weeklyActivity([], NOW);
  assert.equal(week.questions, 0);
  assert.equal(week.accuracy, null);
  assert.equal(week.peak, 1);
});

test('accuracyByCategory rolls set scores up to body systems', () => {
  const history = cleanHistory([
    { correct: 8, total: 10, at: NOW, mode: 'exam', setId: null, topics: [], sets: [{ setId: 'dolasim', correct: 8, total: 10 }, { setId: 'iskelet', correct: 4, total: 10 }] },
    { correct: 9, total: 10, at: NOW - DAY, mode: 'set', setId: 'dolasim', topics: [], sets: [{ setId: 'dolasim', correct: 9, total: 10 }] },
  ]);
  const categoryOf = id => ({ dolasim: 'Organ sistemleri', iskelet: 'Hareket sistemi' }[id] || null);
  const byCategory = accuracyByCategory(history, categoryOf);
  const circulation = byCategory.find(entry => entry.category === 'Organ sistemleri');
  const skeletal = byCategory.find(entry => entry.category === 'Hareket sistemi');
  assert.deepEqual(circulation, { category: 'Organ sistemleri', correct: 17, total: 20, attempts: 2, accuracy: 0.85 });
  assert.deepEqual(skeletal, { category: 'Hareket sistemi', correct: 4, total: 10, attempts: 1, accuracy: 0.4 });
  // A dedicated set attempt without a set breakdown still counts (legacy rows).
  const legacy = cleanHistory([{ correct: 5, total: 10, at: NOW, mode: 'set', setId: 'kas', topics: [], sets: [] }]);
  const muscles = accuracyByCategory(legacy, id => (id === 'kas' ? 'Hareket sistemi' : null));
  assert.deepEqual(muscles, [{ category: 'Hareket sistemi', correct: 5, total: 10, attempts: 1, accuracy: 0.5 }]);
});

// --- Pratik (şemalı) sınav kâğıdı -----------------------------------------

test('the practical paper pool is exam-shaped and answer-checkable', () => {
  const pool = visualExamQuestions('tr');
  assert.ok(pool.length >= 20, 'enough visual questions for a timed paper');
  const ids = new Set(pool.map(q => q.id));
  assert.equal(ids.size, pool.length, 'question ids are unique');
  for (const question of pool) {
    assert.equal(question.type, 'choice');
    assert.equal(question.practical, true);
    assert.equal(question.setId, null);
    assert.equal(typeof question.figure, 'string');
    assert.equal(typeof question.text, 'string');
    assert.ok(question.options.length >= 3);
    assert.ok(question.correct >= 0 && question.correct < question.options.length);
    const built = buildQuestion(question, () => 0.42);
    assert.equal(built.options.length, question.options.length);
    const shown = built.options[built.correct];
    assert.ok(question.options.includes(shown));
    assert.ok(isAnswerCorrect(built, built.correct));
  }
});

test('the practical paper has a shareable scope and route', () => {
  assert.deepEqual(parseExamScope('?k=pratik'), { scope: 'pratik', setId: null, key: 'pratik' });
  const route = routeFromHash('#/sinav?k=pratik');
  assert.equal(route.page, 'exam');
  assert.equal(route.exam.scope, 'pratik');
});
