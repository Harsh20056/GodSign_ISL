/**
 * Step 1: read the hand points from ISL photos.
 *
 *   node tools/isl-references/extract-server.mjs <folder with A, B, … Z subfolders>
 *
 * Then open http://localhost:5180. The page runs the same MediaPipe model as the
 * app on every photo and saves one JSON file per letter in the landmarks folder.
 * Afterwards, http://localhost:5180/sign-photos saves the photo shown to learners
 * for each letter in public/signs.
 * To go faster, share the letters between tabs: /?letters=ABCDEF, /?letters=GHIJKL …
 */
import { createServer } from 'node:http';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildReferenceSigns } from '../../src/utils/signRecognition.js';
import { readExamples, writeExamples } from '../../src/utils/referenceExamples.js';
import { getSignCrop } from '../../src/utils/signCrop.js';
import { loadPhotos } from './photos.mjs';

const PORT = 5180;
const HERE = import.meta.dirname;
const SIGN_PHOTOS_DIR = path.join(HERE, '../../public/signs');
const photosDir = process.argv[2];

if (!photosDir) {
  console.error('Usage: node tools/isl-references/extract-server.mjs <photos folder>');
  process.exit(1);
}

const listPhotos = async () => {
  const photos = [];
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    const files = await readdir(path.join(photosDir, letter));
    files
      .filter((file) => /\.(jpe?g|png)$/i.test(file))
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) // 2.jpg before 10.jpg
      .forEach((file) => photos.push({ letter, file }));
  }
  return photos;
};

/** For each letter: the photo its skeleton was taken from, and the part to show. */
const listSignPhotos = () => {
  const photos = loadPhotos();
  const examples = readExamples(writeExamples(photos)); // the same numbers the app uses
  return buildReferenceSigns(examples).map(({ letter, hands }) => ({
    letter,
    file: photos[examples.findIndex((example) => example.hands === hands)].file,
    crop: getSignCrop(hands),
  }));
};

const readBody = async (request) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks);
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://localhost:${PORT}`);
    if (request.method === 'POST' && url.pathname === '/landmarks') {
      const letter = path.basename(url.searchParams.get('letter'));
      await mkdir(path.join(HERE, 'landmarks'), { recursive: true });
      await writeFile(path.join(HERE, 'landmarks', `${letter}.json`), await readBody(request));
      response.end('Saved');
    } else if (request.method === 'POST' && url.pathname === '/sign-photo') {
      const letter = path.basename(url.searchParams.get('letter'));
      await mkdir(SIGN_PHOTOS_DIR, { recursive: true });
      await writeFile(path.join(SIGN_PHOTOS_DIR, `${letter}.webp`), await readBody(request));
      response.end('Saved');
    } else if (url.pathname === '/sign-photo-list') {
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify(listSignPhotos()));
    } else if (url.pathname === '/sign-photos') {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      response.end(await readFile(path.join(HERE, 'sign-photos.html')));
    } else if (url.pathname === '/photos') {
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify(await listPhotos()));
    } else if (url.pathname === '/photo') {
      const letter = path.basename(url.searchParams.get('letter'));
      const file = path.basename(url.searchParams.get('file'));
      response.end(await readFile(path.join(photosDir, letter, file)));
    } else if (url.pathname === '/') {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      response.end(await readFile(path.join(HERE, 'extract.html')));
    } else {
      response.writeHead(404).end();
    }
  } catch (error) {
    console.error(error);
    response.writeHead(500).end(error.message);
  }
});

server.listen(PORT, '127.0.0.1', () => console.log(`Open http://localhost:${PORT}`));
