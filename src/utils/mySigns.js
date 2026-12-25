/**
 * A person's own recordings of the ISL letters, kept in this browser only.
 * They are added to the ISL examples, because hands and webcams differ.
 */
import { readExamples, writeExamples } from './referenceExamples.js';
import { rankLetters } from './signRecognition.js';

export const EXAMPLES_PER_LETTER = 6;
const MIN_FRAMES = 3;

// A recording must have its letter among the closest few ISL letters. This allows
// for different hands but stops a wrong sign from being saved.
const MAX_RANK = 5;

const storageKey = (userId) => `godsign_my_signs_${userId}`;

export const loadMySigns = (userId) => {
  try {
    return readExamples(JSON.parse(localStorage.getItem(storageKey(userId))) ?? []);
  } catch (error) {
    console.error('Could not read saved signs:', error);
    return [];
  }
};

/** Returns false if the browser refused to store them. */
export const saveMySigns = (userId, examples) => {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(writeExamples(examples)));
    return true;
  } catch (error) {
    console.error('Could not save signs:', error);
    return false;
  }
};

const pickEvenly = (items, count) =>
  items.length <= count
    ? items
    : Array.from({ length: count }, (_, i) => items[Math.floor((i * items.length) / count)]);

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/**
 * Check the frames recorded for one letter against the ISL references.
 * @returns {{ status: 'no_hands'|'needs_two_hands'|'needs_one_hand'|'looks_different'|'ok', looksLike?: string, examples?: object[] }}
 */
export const checkRecording = (frames, sign, referenceSigns) => {
  const withHands = frames.filter((hands) => hands.length > 0);
  if (withHands.length < MIN_FRAMES) return { status: 'no_hands' };

  const usable = withHands.filter(
    (hands) => hands.length === sign.handCount || (sign.hidesOneHand && hands.length === 1)
  );
  if (usable.length < MIN_FRAMES) {
    return { status: sign.handCount === 2 ? 'needs_two_hands' : 'needs_one_hand' };
  }

  const chosen = pickEvenly(usable, EXAMPLES_PER_LETTER);
  const rankings = chosen.map((hands) => rankLetters(hands, referenceSigns));
  const rank = median(rankings.map((ranking) => ranking.findIndex((r) => r.letter === sign.letter) + 1));
  if (rank > MAX_RANK) {
    return { status: 'looks_different', looksLike: rankings[Math.floor(rankings.length / 2)][0].letter };
  }

  return { status: 'ok', examples: chosen.map((hands) => ({ letter: sign.letter, hands })) };
};
