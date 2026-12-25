import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPhotos } from '../../tools/isl-references/photos.mjs';
import { addExamples, buildReferenceSigns, recognizeSign } from './signRecognition.js';
import { checkRecording, EXAMPLES_PER_LETTER } from './mySigns.js';
import { readExamples, writeExamples } from './referenceExamples.js';

const signs = buildReferenceSigns(loadPhotos());
const signFor = (letter) => signs.find((sign) => sign.letter === letter);
const record = (hands, frames = 20) => Array(frames).fill(hands);

test('keeps a few examples of a correct sign', () => {
  const result = checkRecording(record(signFor('A').hands), signFor('A'), signs);
  assert.equal(result.status, 'ok');
  assert.equal(result.examples.length, EXAMPLES_PER_LETTER);
});

test('refuses a wrong sign, so only ISL shapes can be saved', () => {
  const result = checkRecording(record(signFor('B').hands), signFor('X'), signs);
  assert.equal(result.status, 'looks_different');
  assert.equal(result.looksLike, 'B');
});

test('explains missing hands', () => {
  assert.equal(checkRecording([], signFor('A'), signs).status, 'no_hands');
  assert.equal(checkRecording(record([signFor('A').hands[0]]), signFor('A'), signs).status, 'needs_two_hands');
  assert.equal(checkRecording(record(signFor('A').hands), signFor('C'), signs).status, 'needs_one_hand');
});

test('own recordings make an unusual hand recognisable', () => {
  // A hand bent so far from the photos that it is not accepted on its own
  const unusual = signFor('C').hands.map((hand) => {
    const wrist = hand[0];
    return hand.map((p, i) => ({ x: p.x + (i % 4) * 0.09 * (p.y - wrist.y), y: p.y - (i % 3) * 0.12 * (p.x - wrist.x), z: p.z * 6 }));
  });
  const before = recognizeSign(unusual, signs);
  const mine = addExamples(signs, [{ letter: 'C', hands: unusual }]);
  const after = recognizeSign(unusual, mine);
  assert.ok(after.score > before.score);
  assert.equal(after.status, 'match');
  assert.equal(after.letter, 'C');
});

test('saved examples survive being stored', () => {
  const [example] = readExamples(writeExamples([{ letter: 'A', hands: signFor('A').hands }]));
  assert.equal(recognizeSign(example.hands, signs).letter, 'A');
});
