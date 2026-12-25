/**
 * Step 2: turn the hand points into the app's reference file and report accuracy.
 *
 *   node tools/isl-references/build.mjs
 */
import { writeFileSync } from 'node:fs';
import { evaluate } from './evaluate.mjs';
import { loadPhotos } from './photos.mjs';
import { writeExamples } from '../../src/utils/referenceExamples.js';

const OUTPUT = new URL('../../src/data/islExamples.json', import.meta.url);

const photos = loadPhotos();

writeFileSync(
  OUTPUT,
  JSON.stringify({
    source: 'Hambir et al., Mendeley Data V3, doi:10.17632/2tj6c7pzfk.3, CC BY 4.0. Hand points extracted from the photos.',
    examples: writeExamples(photos),
  })
);

const { right, wrong, unsure, perLetter, mistakes } = evaluate(photos);
const percent = (value) => `${(value * 100).toFixed(1)}%`;
console.log(`Saved ${photos.length} examples.`);
console.log(`On unseen photos: ${percent(right)} right, ${percent(wrong)} wrong, ${percent(unsure)} unsure`);
console.table(perLetter);
console.log('Mistakes:', mistakes);
