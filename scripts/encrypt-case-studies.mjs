// Encrypts the local, git-ignored case-study JSON and media so only ciphertext is committed and deployed.
// Usage: PORTFOLIO_PASSWORD='your-password' npm run encrypt:cases
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash, webcrypto as crypto } from 'node:crypto';

const source = new URL('../src/data/portfolio-case-studies.json', import.meta.url);
const target = new URL('../src/data/portfolio-case-studies.enc.json', import.meta.url);
const mediaSource = new URL('../src/data/case-media/', import.meta.url);
const mediaTarget = new URL('../public/case-media/', import.meta.url);
const iterations = 600_000;

const password = process.env.PORTFOLIO_PASSWORD?.trim().toLowerCase();
if (!password) {
  console.error('Set PORTFOLIO_PASSWORD to the case-study password.');
  process.exit(1);
}

const parsed = JSON.parse(await readFile(source, 'utf8'));
if (!Array.isArray(parsed.caseStudies) || parsed.caseStudies.length === 0) {
  console.error('Expected a caseStudies array in src/data/portfolio-case-studies.json.');
  process.exit(1);
}

const base64 = bytes => Buffer.from(bytes).toString('base64');
const encoder = new TextEncoder();

// Reuse the existing salt so the key, and therefore unchanged encrypted media, stays stable between runs.
let salt;
try {
  salt = Buffer.from(JSON.parse(await readFile(target, 'utf8')).salt, 'base64');
} catch {}
if (salt?.length !== 16) salt = crypto.getRandomValues(new Uint8Array(16));

const baseKey = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
  baseKey,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt', 'decrypt'],
);

async function encryptMedia(name) {
  const bytes = await readFile(new URL(name, mediaSource));
  const file = `${createHash('sha256').update(bytes).digest('hex').slice(0, 20)}.bin`;
  const output = new URL(file, mediaTarget);
  try {
    const existing = await readFile(output);
    const plain = Buffer.from(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: existing.subarray(0, 12) }, key, existing.subarray(12)));
    if (plain.equals(bytes)) return file;
  } catch {}
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
  await writeFile(output, Buffer.concat([iv, ciphertext]));
  return file;
}

await mkdir(mediaTarget, { recursive: true });
const usedMedia = new Set();
for (const story of parsed.caseStudies) {
  // Private working notes stay in the source JSON and are never published.
  delete story.notes;
  const images = [
    ...(story.gallery?.figures ?? []),
    ...(story.gallery?.groups ?? []).flatMap(group => group.figures),
    ...(story.nextSteps?.figure ? [story.nextSteps.figure] : []),
    ...(story.nextSteps?.figures ?? []),
  ];
  for (const figure of images) {
    figure.file = await encryptMedia(figure.media);
    usedMedia.add(figure.file);
    delete figure.media;
  }
}
for (const file of await readdir(mediaTarget)) {
  if (file.endsWith('.bin') && !usedMedia.has(file)) await rm(new URL(file, mediaTarget));
}

const plaintext = JSON.stringify(parsed);
const iv = crypto.getRandomValues(new Uint8Array(12));
const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(plaintext)));

const roundTrip = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext));
if (roundTrip !== plaintext) throw new Error('Encryption round-trip failed.');

await writeFile(target, `${JSON.stringify({ version: 1, iterations, salt: base64(salt), iv: base64(iv), ciphertext: base64(ciphertext) }, null, 2)}\n`);
console.log(`Encrypted ${parsed.caseStudies.length} case studies and ${usedMedia.size} media files.`);
