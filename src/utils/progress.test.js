import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { LETTERS } from '../data/letters.js';
import { DEPARTMENT_MESSAGES, MESSAGES } from '../data/messages.js';
import { getProgress as getProgressFor, markLessonComplete, markMessageWatched, resetProgress } from './progress.js';

const USER = 'learner@example.com';
const POLICE = DEPARTMENT_MESSAGES.police;
const getProgress = (user) => getProgressFor(user, POLICE);
const passAllLetters = () => LETTERS.forEach((_, index) => markLessonComplete(index + 1, USER));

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

test('the certificate needs all 26 letters and all 6 message videos', () => {
  passAllLetters();
  assert.equal(getProgress(USER).isCourseComplete, false);

  POLICE.slice(0, 5).forEach((id) => markMessageWatched(id, USER));
  assert.equal(getProgress(USER).isCourseComplete, false);
  assert.notEqual(getProgress(USER).percentage, 100);

  markMessageWatched(POLICE[5], USER);
  assert.equal(getProgress(USER).isCourseComplete, true);
  assert.equal(getProgress(USER).percentage, 100);
});

test('videos of another department do not count', () => {
  passAllLetters();
  DEPARTMENT_MESSAGES.health.forEach((id) => markMessageWatched(id, USER));
  assert.equal(getProgress(USER).isCourseComplete, false);
});

test('every department has six different messages that can be fingerspelled', () => {
  for (const ids of Object.values(DEPARTMENT_MESSAGES)) {
    assert.equal(new Set(ids).size, 6);
    for (const id of ids) assert.match(MESSAGES[id].word, /^[A-Z]+$/);
  }
});

test('repeating a lesson or saving an unknown one does not add progress', () => {
  [1, 1, 1, 0, 27].forEach((id) => markLessonComplete(id, USER));
  assert.deepEqual(getProgress(USER).completedIds, [1]);
});

test('progress is separate for each learner and can be reset', () => {
  markLessonComplete(3, USER);
  markMessageWatched('help', USER);
  assert.equal(getProgress('other@example.com').completedCount, 0);
  resetProgress(USER);
  assert.deepEqual(getProgress(USER).watchedIds, []);
  assert.equal(getProgress(USER).completedCount, 0);
});
