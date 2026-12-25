import test from 'node:test';
import assert from 'node:assert/strict';
import { initialHold, updateHold } from './letterHold.js';

/** Play [letter, milliseconds] steps and return the typed text. */
const type = (steps, frameMs = 40) => {
  let hold = initialHold;
  let now = 1000;
  let text = '';
  for (const [letter, duration] of steps) {
    for (let t = 0; t < duration; t += frameMs, now += frameMs) {
      const result = updateHold(hold, letter, now);
      hold = result.hold;
      if (result.acceptedLetter) text += result.acceptedLetter;
    }
  }
  return text;
};

test('accepts a letter once, however long it is held', () => {
  assert.equal(type([['H', 5000]]), 'H');
});

test('ignores a letter that is not held long enough', () => {
  assert.equal(type([['H', 500], [null, 500]]), '');
});

test('moves straight from one letter to the next', () => {
  assert.equal(type([['H', 1000], ['E', 1000]]), 'HE');
});

test('types a double letter when the hands relax in between', () => {
  assert.equal(type([['L', 1000], [null, 500], ['L', 1000]]), 'LL');
});

test('a short dropout does not restart or repeat a letter', () => {
  assert.equal(type([['A', 400], [null, 80], ['A', 480]]), 'A');
  assert.equal(type([['A', 1000], [null, 200], ['A', 1000]]), 'A');
});

test('a long dropout restarts the hold', () => {
  assert.equal(type([['A', 500], [null, 400], ['A', 500]]), '');
});

test('works on slow computers with only three frames a second', () => {
  assert.equal(type([['A', 2000], [null, 1000], ['A', 2000], ['B', 2000]], 333), 'AAB');
});
