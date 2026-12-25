/**
 * Indian Sign Language (ISL) fingerspelling recognition.
 *
 * The camera's hands are compared with real examples of every letter, and the
 * letter of the closest example wins ("nearest neighbour"):
 *   1. MediaPipe gives 21 points (x, y, z) for each hand.
 *   2. Coordinates are corrected for the camera's shape (wide or tall).
 *   3. Each hand is moved to its wrist and scaled to size 1, so where the
 *      person stands and how close they are does not matter.
 *   4. Most ISL letters use two hands, so both hands are compared together,
 *      along with the direction from one wrist to the other.
 *   5. The closest letter is accepted only if it is close enough and clearly
 *      closer than any other letter.
 */

const POINTS_PER_HAND = 21;

// MediaPipe's depth (z) is only an estimate, so it counts much less than x and y
const DEPTH_WEIGHT = 0.25;

// How much the position of the hands relative to each other matters
const WRIST_OFFSET_WEIGHT = 0.5;

// Each example is also stored slightly turned, because people tilt their hands
const TILTS_IN_DEGREES = [-25, -12, 0, 12, 25];

// A distance of 0 scores 100%, this distance or more scores 0%
const ZERO_SCORE_DISTANCE = 2;

const MAX_MATCH_DISTANCE = 0.8; // a score of 60%
const MIN_DISTANCE_LEAD = 0.05; // the best letter must beat the next by this much

// MediaPipe often sees one hand when two overlap (H, M, N). If that happened in
// at least this share of a letter's photos, learners are not told to add a hand.
const MIN_HIDDEN_HAND_SHARE = 0.2;

const distance = (a, b) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  return Math.sqrt(sum);
};

export const distanceToScore = (value) =>
  Math.round(Math.max(0, 100 * (1 - value / ZERO_SCORE_DISTANCE)));

const mapPoints = (hands, change) => hands.map((hand) => hand.map(change));

/**
 * MediaPipe divides x by the picture's width and y by its height, which squashes
 * hands in a wide picture. Multiplying by width / height restores their shape.
 */
export const correctAspect = (hands, aspect) =>
  mapPoints(hands, (p) => ({ x: p.x * aspect, y: p.y, z: p.z * aspect }));

const mirror = (hands) => mapPoints(hands, (p) => ({ ...p, x: -p.x }));

const tilt = (hands, degrees) => {
  const cos = Math.cos((degrees * Math.PI) / 180);
  const sin = Math.sin((degrees * Math.PI) / 180);
  return mapPoints(hands, (p) => ({ x: p.x * cos - p.y * sin, y: p.x * sin + p.y * cos, z: p.z }));
};

const normalizeHand = (hand) => {
  const wrist = hand[0];
  const centred = hand
    .slice(0, POINTS_PER_HAND)
    .map((p) => [p.x - wrist.x, p.y - wrist.y, (p.z - wrist.z) * DEPTH_WEIGHT]);
  const size = Math.max(...centred.map((p) => Math.hypot(...p))) || 1;
  return { values: centred.flat().map((v) => v / size), size };
};

/** Turn one or two hands into the list of numbers that signs are compared by. */
export const toFeatures = (hands) => {
  if (hands.length === 1) return normalizeHand(hands[0]).values;

  // Left-most hand first, because MediaPipe can return them in any order
  const [first, second] = [...hands].sort((a, b) => a[0].x - b[0].x);
  const a = normalizeHand(first);
  const b = normalizeHand(second);
  const averageSize = (a.size + b.size) / 2;

  // Dividing by √2 keeps two-handed distances on the same scale as one-handed
  const shape = [...a.values, ...b.values].map((v) => v / Math.SQRT2);
  const offset = [second[0].x - first[0].x, second[0].y - first[0].y].map(
    (v) => (WRIST_OFFSET_WEIGHT * v) / averageSize
  );
  return [...shape, ...offset];
};

/** The example most like all the others, used to show learners the hand shape. */
const pickTypical = (examples) => {
  const features = examples.map((example) => toFeatures(example.hands));
  const totals = features.map((a) => features.reduce((sum, b) => sum + distance(a, b), 0));
  return examples[totals.indexOf(Math.min(...totals))];
};

// The mirrored copy lets left-handed signers be recognised too
const toVariants = ({ hands }) =>
  [hands, mirror(hands)].flatMap((version) =>
    TILTS_IN_DEGREES.map((degrees) => ({
      handCount: hands.length,
      features: toFeatures(tilt(version, degrees)),
    }))
  );

/**
 * Prepare the reference signs.
 * @param {{ letter: string, hands: {x,y,z}[][] }[]} examples - aspect-corrected hands
 */
export const buildReferenceSigns = (examples) => {
  const letters = [...new Set(examples.map((example) => example.letter))].sort();

  return letters.map((letter) => {
    const all = examples.filter((example) => example.letter === letter);
    const oneHand = all.filter((example) => example.hands.length === 1);
    const twoHands = all.filter((example) => example.hands.length === 2);
    const handCount = twoHands.length > 0 ? 2 : 1;

    return {
      letter,
      handCount,
      hidesOneHand: handCount === 2 && oneHand.length / all.length >= MIN_HIDDEN_HAND_SHARE,
      hands: pickTypical(handCount === 2 ? twoHands : oneHand).hands,
      variants: all.flatMap(toVariants),
    };
  });
};

/** Add a person's own recordings, which are compared in the same way. */
export const addExamples = (signs, examples) =>
  signs.map((sign) => ({
    ...sign,
    variants: [
      ...sign.variants,
      ...examples.filter((example) => example.letter === sign.letter).flatMap(toVariants),
    ],
  }));

const distanceToSign = (features, handCount, sign) => {
  let closest = Infinity;
  for (const variant of sign.variants) {
    if (variant.handCount === handCount) {
      closest = Math.min(closest, distance(features, variant.features));
    }
  }
  return closest;
};

const isCompleteHand = (hand) => Array.isArray(hand) && hand.length >= POINTS_PER_HAND;
const usableHands = (hands) => (hands || []).filter(isCompleteHand).slice(0, 2);

/** All letters with their distance to the hands, closest first. */
export const rankLetters = (hands, referenceSigns) => {
  const features = toFeatures(hands);
  return referenceSigns
    .map((sign) => ({ letter: sign.letter, distance: distanceToSign(features, hands.length, sign) }))
    .sort((a, b) => a.distance - b.distance);
};

/**
 * Find which letter the (aspect-corrected) hands are showing.
 * status: 'no_hand' | 'unknown' | 'ambiguous' | 'match'
 */
export const recognizeSign = (detectedHands, referenceSigns) => {
  const hands = usableHands(detectedHands);
  if (hands.length === 0) return { status: 'no_hand', letter: null, score: 0, runnerUp: null };

  const [best, next] = rankLetters(hands, referenceSigns);

  let status = 'match';
  if (best.distance > MAX_MATCH_DISTANCE) status = 'unknown';
  else if (next.distance - best.distance < MIN_DISTANCE_LEAD) status = 'ambiguous';

  return {
    status,
    letter: best.letter,
    score: distanceToScore(best.distance),
    runnerUp: next.letter,
  };
};

/**
 * Score the (aspect-corrected) hands against one letter being practised.
 * status: 'no_hand' | 'needs_two_hands' | 'needs_one_hand' | 'scored'
 */
export const scoreAgainstLetter = (detectedHands, sign) => {
  const hands = usableHands(detectedHands);
  if (hands.length === 0) return { status: 'no_hand', score: 0 };

  if (hands.length < sign.handCount && !sign.hidesOneHand) return { status: 'needs_two_hands', score: 0 };
  if (hands.length > sign.handCount) return { status: 'needs_one_hand', score: 0 };

  const closest = distanceToSign(toFeatures(hands), hands.length, sign);
  return { status: 'scored', score: distanceToScore(closest) };
};
