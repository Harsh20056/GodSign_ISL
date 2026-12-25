/**
 * Makes the sign videos. Run it, then open http://localhost:5181/
 *   node tools/sign-videos/server.mjs
 * The browser draws and encodes each video, and this server saves it in tools/sign-videos/output.
 */
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const PORT = 5181;
const HERE = import.meta.dirname;
const ROOT = path.join(HERE, '../..');
const OUTPUT = path.join(HERE, 'output');

const FILES = {
  '/': [path.join(HERE, 'make-videos.html'), 'text/html; charset=utf-8'],
  '/messages.js': [path.join(ROOT, 'src/data/messages.js'), 'text/javascript; charset=utf-8'],
  '/mediabunny.js': [path.join(ROOT, 'node_modules/mediabunny/dist/bundles/mediabunny.min.mjs'), 'text/javascript'],
};

createServer(async (request, response) => {
  const url = new URL(request.url, `http://localhost:${PORT}`);
  const id = url.searchParams.get('id') ?? '';
  const letter = url.pathname.match(/^\/signs\/([A-Z])\.webp$/)?.[1];

  try {
    if (request.method === 'POST' && url.pathname === '/video' && /^[a-z]+$/.test(id)) {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      await mkdir(OUTPUT, { recursive: true });
      await writeFile(path.join(OUTPUT, `${id}.mp4`), Buffer.concat(chunks));
      response.end('Saved');
    } else if (letter) {
      response.setHeader('Content-Type', 'image/webp');
      response.end(await readFile(path.join(ROOT, `public/signs/${letter}.webp`)));
    } else if (FILES[url.pathname]) {
      const [file, type] = FILES[url.pathname];
      response.setHeader('Content-Type', type);
      response.end(await readFile(file));
    } else {
      response.statusCode = 404;
      response.end('Not found');
    }
  } catch (error) {
    console.error(error);
    response.statusCode = 500;
    response.end('Failed');
  }
}).listen(PORT, 'localhost', () => console.log(`Open http://localhost:${PORT}/`));
