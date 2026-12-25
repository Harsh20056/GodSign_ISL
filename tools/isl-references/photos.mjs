import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { correctAspect } from '../../src/utils/signRecognition.js';

const LANDMARKS_DIR = path.join(import.meta.dirname, 'landmarks');

// The dataset repeats some photos to reach 20 per letter. Two photos whose
// points all agree this closely are the same photo.
const SAME_PHOTO = 0.004;

const isSamePhoto = (a, b) =>
  a.hands.length === b.hands.length &&
  a.hands.every((hand, h) =>
    hand.every((p, i) => Math.abs(p.x - b.hands[h][i].x) < SAME_PHOTO && Math.abs(p.y - b.hands[h][i].y) < SAME_PHOTO)
  );

/** Every different photo with at least one detected hand: { letter, file, index, hands }. */
export const loadPhotos = () =>
  readdirSync(LANDMARKS_DIR).flatMap((letterFile) => {
    const letter = path.basename(letterFile, '.json');
    const unique = [];
    JSON.parse(readFileSync(path.join(LANDMARKS_DIR, letterFile), 'utf8')).forEach((photo, index) => {
      const points = photo.hands.map((hand) => hand.map(([x, y, z]) => ({ x, y, z })));
      const entry = { letter, file: photo.file, index, hands: correctAspect(points, photo.aspect) };
      if (entry.hands.length > 0 && !unique.some((other) => isSamePhoto(other, entry))) unique.push(entry);
    });
    return unique;
  });
