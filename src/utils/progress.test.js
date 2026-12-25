import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { LETTERS } from '../data/letters.js';
import { getProgress, markLessonComplete, resetProgress } from './progress.js';

const USER = 'learner@example.com';

beforeEach(() => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    key: (index) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
  };
});

test('a new learner starts with nothing completed', () => {
  assert.equal(getProgress(USER).completedCount, 0);
  assert.equal(getProgress('admin@godsign.gov.in').completedCount, 0);
});

test('A to E alone do not complete the course', () => {
  [1, 2, 3, 4, 5].forEach((id) => markLessonComplete(id, USER));
  assert.equal(getProgress(USER).completedCount, 5);
  assert.equal(getProgress(USER).isCourseComplete, false);
});

test('the course is complete only after every letter', () => {
  for (let id = 1; id < LETTERS.length; id++) markLessonComplete(id, USER);
  assert.equal(getProgress(USER).isCourseComplete, false);
  assert.notEqual(getProgress(USER).percentage, 100);

  markLessonComplete(LETTERS.length, USER);
  assert.equal(getProgress(USER).isCourseComplete, true);
  assert.equal(getProgress(USER).percentage, 100);
});

test('repeating a lesson or saving an unknown one does not add progress', () => {
  [1, 1, 1, 0, 27].forEach((id) => markLessonComplete(id, USER));
  assert.deepEqual(getProgress(USER).completedIds, [1]);
});

test('progress is separate for each learner and can be reset', () => {
  markLessonComplete(3, USER);
  assert.equal(getProgress('other@example.com').completedCount, 0);
  resetProgress(USER);
  assert.equal(getProgress(USER).completedCount, 0);
});
