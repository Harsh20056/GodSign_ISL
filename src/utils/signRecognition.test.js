import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildReferenceSigns, correctAspect, recognizeSign, scoreAgainstLetter } from './signRecognition.js';
import { readExamples } from './referenceExamples.js';
import { evaluate } from '../../tools/isl-references/evaluate.mjs';
import { loadPhotos } from '../../tools/isl-references/photos.mjs';

const data = JSON.parse(readFileSync(new URL('../data/islExamples.json', import.meta.url)));
const signs = buildReferenceSigns(readExamples(data.examples));
const signFor = (letter) => signs.find((sign) => sign.letter === letter);
const change = (hands, fn) => hands.map((hand) => hand.map(fn));

test('reads at least 90% of photos it has never seen, and under 3% wrongly', () => {
  const { right, wrong } = evaluate(loadPhotos());
  assert.ok(right >= 0.9, `right: ${right}`);
  assert.ok(wrong < 0.03, `wrong: ${wrong}`);
});

test('covers all 26 ISL letters, most of them two-handed', () => {
  assert.equal(signs.map((s) => s.letter).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.equal(signs.filter((s) => s.handCount === 1).map((s) => s.letter).join(''), 'CILOUV');
});

test('reference hands have realistic palms', () => {
  // The first reference file averaged left- and right-facing hands together, which
  // flattened palms to 21-30% of their length. Real palms are far wider than that.
  for (const { letter, hands } of signs) {
    for (const hand of hands) {
      const length = (a, b) => Math.hypot(hand[a].x - hand[b].x, hand[a].y - hand[b].y, hand[a].z - hand[b].z);
      assert.ok(length(5, 17) / length(0, 9) > 0.35, `${letter} palm is too narrow`);
    }
  }
});

test('ignores where the hands are and how close they are to the camera', () => {
  for (const { letter, hands } of signs) {
    const moved = change(hands, (p) => ({ x: p.x * 0.5 + 0.3, y: p.y * 0.5 + 0.1, z: p.z * 0.5 }));
    assert.equal(recognizeSign(moved, signs).letter, letter);
  }
});

test('gives the same answer for wide and tall cameras', () => {
  for (const { letter, hands } of signs) {
    for (const aspect of [16 / 9, 4 / 3, 3 / 4]) {
      const fromCamera = change(hands, (p) => ({ x: p.x / aspect, y: p.y, z: p.z / aspect }));
      assert.equal(recognizeSign(correctAspect(fromCamera, aspect), signs).letter, letter);
    }
  }
});

test('ignores the order of the hands and which hand is dominant', () => {
  for (const { letter, hands } of signs) {
    assert.equal(recognizeSign([...hands].reverse(), signs).letter, letter);
    assert.equal(recognizeSign(change(hands, (p) => ({ ...p, x: 1 - p.x })), signs).letter, letter);
  }
});

test('asks learners for the right number of hands', () => {
  assert.equal(scoreAgainstLetter([signFor('A').hands[0]], signFor('A')).status, 'needs_two_hands');
  assert.equal(scoreAgainstLetter(signFor('A').hands, signFor('C')).status, 'needs_one_hand');
});

test('accepts one visible hand for letters whose hands overlap', () => {
  assert.equal(signFor('H').hidesOneHand, true);
  assert.equal(scoreAgainstLetter([signFor('H').hands[0]], signFor('H')).status, 'scored');
});

test('scores the right letter high and a wrong letter lower', () => {
  assert.equal(scoreAgainstLetter(signFor('A').hands, signFor('A')).score, 100);
  assert.ok(scoreAgainstLetter(signFor('B').hands, signFor('A')).score < 70);
});

test('handles no hands and incomplete hands', () => {
  assert.equal(recognizeSign(null, signs).status, 'no_hand');
  assert.equal(recognizeSign([[{ x: 0, y: 0, z: 0 }]], signs).status, 'no_hand');
});
