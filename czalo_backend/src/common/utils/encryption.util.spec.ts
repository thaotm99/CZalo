import { encrypt, decrypt, hmacSha256Equal } from './encryption.util';
import * as crypto from 'crypto';

const SECRET = 'test-secret-key-32-bytes-minimum';

describe('encryption.util', () => {
  // ── encrypt / decrypt ─────────────────────────────────────────────────────
  describe('encrypt & decrypt', () => {
    it('decrypts back to original plaintext', () => {
      const plain = 'hello world';
      const stored = encrypt(plain, SECRET);
      expect(decrypt(stored, SECRET)).toBe(plain);
    });

    it('produces "iv_hex:ciphertext_hex" format', () => {
      const stored = encrypt('test', SECRET);
      const parts = stored.split(':');
      expect(parts).toHaveLength(2);
      expect(parts[0]).toMatch(/^[0-9a-f]{32}$/); // 16 bytes IV = 32 hex chars
    });

    it('produces different ciphertext each call (random IV)', () => {
      const plain = 'same-input';
      expect(encrypt(plain, SECRET)).not.toBe(encrypt(plain, SECRET));
    });

    it('handles unicode strings', () => {
      const plain = 'Xin chào thế giới 🌍';
      expect(decrypt(encrypt(plain, SECRET), SECRET)).toBe(plain);
    });

    it('handles empty string', () => {
      expect(decrypt(encrypt('', SECRET), SECRET)).toBe('');
    });

    it('handles long strings', () => {
      const plain = 'a'.repeat(10_000);
      expect(decrypt(encrypt(plain, SECRET), SECRET)).toBe(plain);
    });
  });

  // ── hmacSha256Equal ───────────────────────────────────────────────────────
  describe('hmacSha256Equal', () => {
    const data = Buffer.from('{"event":"payment","amount":99000}');

    it('returns true for matching HMAC', () => {
      const expected = crypto.createHmac('sha256', SECRET).update(data).digest('hex');
      expect(hmacSha256Equal(SECRET, data, expected)).toBe(true);
    });

    it('returns false for wrong signature', () => {
      expect(hmacSha256Equal(SECRET, data, 'deadbeef')).toBe(false);
    });

    it('returns false for correct length but wrong value', () => {
      const correct = crypto.createHmac('sha256', SECRET).update(data).digest('hex');
      const tampered = correct.replace(/.$/, correct.endsWith('a') ? 'b' : 'a');
      expect(hmacSha256Equal(SECRET, data, tampered)).toBe(false);
    });

    it('returns false for different-length candidate', () => {
      expect(hmacSha256Equal(SECRET, data, 'short')).toBe(false);
    });

    it('returns false when candidate is empty string', () => {
      expect(hmacSha256Equal(SECRET, data, '')).toBe(false);
    });
  });
});
