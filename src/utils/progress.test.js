import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LETTERS } from '../data/letters.js';
import { DEPARTMENT_MESSAGES, MESSAGES } from '../data/messages.js';
import { mergeItems, summarizeProgress } from './progress.js';

const POLICE = DEPARTMENT_MESSAGES.police;
const letter = (id) => ({ kind: 'letter', itemId: String(id) });
const video = (id) => ({ kind: 'message', itemId: id });
const allLetters = LETTERS.map((_, index) => letter(index + 1));
const summarize = (items) => summarizeProgress(items, POLICE);

test('a new learner starts with nothing completed', () => {
  assert.equal(summarize([]).completedCount, 0);
  assert.equal(summarize([]).percentage, 0);
});

test('A to E alone do not complete the course', () => {
  const progress = summarize([1, 2, 3, 4, 5].map(letter));
  assert.equal(progress.completedCount, 5);
  assert.equal(progress.isCourseComplete, false);
});

test('the certificate needs all 26 letters and all 6 message videos', () => {
  assert.equal(summarize(allLetters).isCourseComplete, false);

  const almost = summarize([...allLetters, ...POLICE.slice(0, 5).map(video)]);
  assert.equal(almost.isCourseComplete, false);
  assert.notEqual(almost.percentage, 100);

  const complete = summarize([...allLetters, ...POLICE.map(video)]);
  assert.equal(complete.isCourseComplete, true);
  assert.equal(complete.percentage, 100);
});

test('videos of another department do not count', () => {
  assert.equal(summarize([...allLetters, ...DEPARTMENT_MESSAGES.health.map(video)]).isCourseComplete, false);
});

test('every department has six different messages that can be fingerspelled', () => {
  for (const ids of Object.values(DEPARTMENT_MESSAGES)) {
    assert.equal(new Set(ids).size, 6);
    for (const id of ids) assert.match(MESSAGES[id].word, /^[A-Z]+$/);
  }
});

test('repeating a lesson or saving an unknown one does not add progress', () => {
  const items = mergeItems([letter(1)], [letter(1), letter(0), letter(27), video('help')]);
  assert.equal(items.length, 4);
  assert.deepEqual(summarize(items).completedIds, [1]);
  assert.deepEqual(summarize(items).watchedIds, ['help']);
});
