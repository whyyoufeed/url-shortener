'use strict';

const crypto = require('crypto');

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Generates a random, URL-safe short code.
 * Base62 keeps codes compact and free of characters that need escaping
 * in a URL path (unlike base64's + / =).
 *
 * @param {number} length
 * @returns {string}
 */
function generateCode(length = 6) {
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return code;
}

module.exports = { generateCode, ALPHABET };
