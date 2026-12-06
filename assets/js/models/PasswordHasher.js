/**
 * Salted password hashing with the browser's Web Crypto API: PBKDF2-HMAC-SHA256.
 * 600,000 rounds follows the current OWASP recommendation. Accounts made with fewer rounds
 * (older versions used 150,000) are upgraded the next time they sign in.
 */
export class PasswordHasher {
  static ITERATIONS = 600000;
  static LEGACY_ITERATIONS = 150000;

  static newSalt() {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return PasswordHasher.toHex(bytes);
  }

  static async hash(password, saltHex, iterations = PasswordHasher.ITERATIONS) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('This browser cannot create accounts on an insecure connection. Open the site over https.');
    }
    const salt = new Uint8Array(saltHex.match(/.{2}/g).map((h) => parseInt(h, 16)));
    const key = await window.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await window.crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256);
    return PasswordHasher.toHex(new Uint8Array(bits));
  }

  static toHex(bytes) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
}
