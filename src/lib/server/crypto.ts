/**
 * AES-GCM symmetric encryption with SESSION_SECRET (owner decision 2026-09):
 * PINs and the child entry token are stored encrypted, so the parent Settings
 * page can display them while a raw DB dump alone does not reveal them.
 */

const encoder = new TextEncoder();
const decoder = new TextDecoder();

async function deriveKey(secret: string): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(secret));
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptString(plaintext: string, secret: string): Promise<string> {
  const key = await deriveKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext),
  );
  const bytes = new Uint8Array(ciphertext);
  const b64 = (u8: Uint8Array) => Array.from(u8, (b) => b.toString(16).padStart(2, '0')).join('');
  return `v1.${b64(iv)}.${b64(bytes)}`;
}

export async function decryptString(packed: string, secret: string): Promise<string | null> {
  try {
    const [tag, ivHex, dataHex] = packed.split('.');
    if (tag !== 'v1' || !ivHex || !dataHex) return null;
    const fromHex = (hex: string) => new Uint8Array((hex.match(/.{2}/g) ?? []).map((h) => parseInt(h, 16)));
    const key = await deriveKey(secret);
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromHex(ivHex) },
      key,
      fromHex(dataHex),
    );
    return decoder.decode(plaintext);
  } catch {
    return null;
  }
}

/** Random 6-digit PIN string. */
export function randomPin(): string {
  const arr = new Uint8Array(4);
  crypto.getRandomValues(arr);
  const n = new DataView(arr.buffer).getUint32(0) % 900000;
  return String(100000 + n);
}

/** Random URL-safe access token (used in the /child/<token> entry link). */
export function randomAccessToken(): string {
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 40);
}
