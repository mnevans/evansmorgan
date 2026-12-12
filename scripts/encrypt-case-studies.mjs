// Encrypts the local, git-ignored case-study JSON so only ciphertext is committed and deployed.
// Usage: PORTFOLIO_PASSWORD='your-password' npm run encrypt:cases
import { readFile, writeFile } from 'node:fs/promises';
import { webcrypto as crypto } from 'node:crypto';

const source = new URL('../src/data/portfolio-case-studies.json', import.meta.url);
const target = new URL('../src/data/portfolio-case-studies.enc.json', import.meta.url);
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

const encoder = new TextEncoder();
const plaintext = JSON.stringify(parsed);
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const baseKey = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
  baseKey,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt', 'decrypt'],
);
const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(plaintext)));

const roundTrip = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext));
if (roundTrip !== plaintext) throw new Error('Encryption round-trip failed.');

const base64 = bytes => Buffer.from(bytes).toString('base64');
await writeFile(target, `${JSON.stringify({ version: 1, iterations, salt: base64(salt), iv: base64(iv), ciphertext: base64(ciphertext) }, null, 2)}\n`);
console.log(`Encrypted ${parsed.caseStudies.length} case studies to src/data/portfolio-case-studies.enc.json`);
