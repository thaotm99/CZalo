import * as crypto from 'crypto';

const ALGO = 'aes-256-cbc';
const IV_LEN = 16;

/** Derive a stable 32-byte key from any string via SHA-256 */
function deriveKey(secret: string): Buffer {
  return crypto.createHash('sha256').update(secret).digest();
}

/**
 * Encrypt plaintext using AES-256-CBC.
 * Returns "iv_hex:ciphertext_hex" — safe to store in DB.
 */
export function encrypt(plaintext: string, secret: string): string {
  const iv = crypto.randomBytes(IV_LEN);
  const cipher = crypto.createCipheriv(ALGO, deriveKey(secret), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}

/** Decrypt a value produced by {@link encrypt}. */
export function decrypt(stored: string, secret: string): string {
  const [ivHex, encHex] = stored.split(':');
  const decipher = crypto.createDecipheriv(
    ALGO,
    deriveKey(secret),
    Buffer.from(ivHex, 'hex'),
  );
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

/**
 * Constant-time HMAC-SHA256 comparison — avoids timing attacks on webhook signatures.
 * Returns false if lengths differ (no exception).
 */
export function hmacSha256Equal(secret: string, data: Buffer, candidate: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(data).digest('hex');
  if (expected.length !== candidate.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(candidate));
}
