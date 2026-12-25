/**
 * Uploads the sign videos to Supabase Storage and lists them in the vocabulary table.
 * Run it from the backend folder:
 *   npm run upload-videos
 * Videos, words and lessons with the same id are updated. Nothing is deleted.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { DEPARTMENT_MESSAGES, MESSAGES } from '../../../src/data/messages.js';
import { supabaseAdmin } from '../config/supabase.js';
import { LESSONS, VOCABULARIES, makeVocabulary } from '../data/signContent.js';

const BUCKET = 'sign-videos';
const MAX_SIZE = 2 * 1024 * 1024;
const VIDEO_DIR = path.join(import.meta.dirname, '../../../tools/sign-videos/output');

// Public, because visitors use the kiosk without signing in
const bucketOptions = { public: true, fileSizeLimit: MAX_SIZE, allowedMimeTypes: ['video/mp4'] };

const { data: bucket } = await supabaseAdmin.storage.getBucket(BUCKET);
if (!bucket) {
  const { error } = await supabaseAdmin.storage.createBucket(BUCKET, bucketOptions);
  if (error) throw error;
}

const files = (await readdir(VIDEO_DIR)).filter((file) => file.endsWith('.mp4'));
for (const file of files) {
  const video = await readFile(path.join(VIDEO_DIR, file));
  const { error } = await supabaseAdmin.storage
    .from(BUCKET)
    .upload(file, video, { contentType: 'video/mp4', upsert: true, cacheControl: '3600' });
  if (error) throw error;
  console.log(`Uploaded ${file} (${(video.length / 1024 / 1024).toFixed(2)} MB)`);
}

// The six messages of each department that has a service in the database
const SERVICE_IDS = { police: 'serv_1', health: 'serv_2', revenue: 'serv_3', transport: 'serv_4' };
const words = [...VOCABULARIES];
for (const [department, serviceId] of Object.entries(SERVICE_IDS)) {
  for (const messageId of DEPARTMENT_MESSAGES[department]) {
    const exists = words.some((word) => word.service_id === serviceId && word.sign_key === messageId);
    if (!exists) words.push(makeVocabulary(`vocab_${department}_${messageId}`, serviceId, MESSAGES[messageId].en, messageId));
  }
}

for (const [table, rows] of [['vocabularies', words], ['lessons', LESSONS]]) {
  const { error } = await supabaseAdmin.from(table).upsert(rows);
  if (error) throw error;
  console.log(`Saved ${rows.length} rows in "${table}".`);
}
console.log(`Done. ${files.length} videos are in "${BUCKET}".`);
