import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/lessons.js';
import { lessonCovers, lessonCover } from '../src/content/lessonCovers.js';

test('home cover map mirrors every lesson image', () => {
  for (const [number, lesson] of Object.entries(lessons)) {
    assert.equal(lessonCovers[number], lesson.image, `lesson ${number}`);
  }
  assert.equal(Object.keys(lessonCovers).length, Object.keys(lessons).length);
  assert.equal(lessonCover(99), '/anatomy-torso.webp');
});
