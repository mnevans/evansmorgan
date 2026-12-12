export interface EncryptedPayload {
  version: number;
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

const fromBase64 = (value: string) => Uint8Array.from(atob(value), character => character.charCodeAt(0));

/** Returns the decrypted JSON value, or null when the password is wrong. */
export async function decryptCaseStudies(payload: EncryptedPayload, password: string): Promise<unknown | null> {
  const normalized = password.trim().toLowerCase();
  const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(normalized), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(payload.salt), iterations: payload.iterations },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  try {
    const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(payload.iv) }, key, fromBase64(payload.ciphertext));
    return JSON.parse(new TextDecoder().decode(plaintext));
  } catch {
    return null;
  }
}
