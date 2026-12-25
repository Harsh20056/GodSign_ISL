/**
 * Measures accuracy on photos the matcher has not seen (5-fold cross-validation).
 *
 * Photos are split into five groups. Each group is tested against references
 * built only from the other four. Neighbouring photos often show the same person,
 * so they are kept in the same group to make the test harder and fairer.
 */
import { buildReferenceSigns, recognizeSign } from '../../src/utils/signRecognition.js';

const GROUPS = 5;
const PHOTOS_PER_GROUP = 4;
const groupOf = (photo) => Math.floor(photo.index / PHOTOS_PER_GROUP) % GROUPS;

export const evaluate = (photos) => {
  const perLetter = {};
  const mistakes = {};

  for (let group = 0; group < GROUPS; group++) {
    const signs = buildReferenceSigns(photos.filter((photo) => groupOf(photo) !== group));
    for (const photo of photos.filter((p) => groupOf(p) === group)) {
      const result = recognizeSign(photo.hands, signs);
      const counts = (perLetter[photo.letter] ??= { right: 0, wrong: 0, unsure: 0 });
      if (result.status !== 'match') counts.unsure++;
      else if (result.letter === photo.letter) counts.right++;
      else {
        counts.wrong++;
        const pair = `${photo.letter} read as ${result.letter}`;
        mistakes[pair] = (mistakes[pair] ?? 0) + 1;
      }
    }
  }

  const share = (key) =>
    Object.values(perLetter).reduce((sum, counts) => sum + counts[key], 0) / photos.length;
  return { right: share('right'), wrong: share('wrong'), unsure: share('unsure'), perLetter, mistakes };
};
