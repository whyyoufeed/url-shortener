'use strict';

/**
 * Validates that a string is a well-formed, shortenable URL.
 *
 * Rules:
 *  - Must parse as an absolute URL (via the WHATWG URL constructor).
 *  - Protocol must be http or https (we don't want to "shorten" mailto:,
 *    javascript:, ftp:, etc).
 *  - Must have a non-empty hostname containing at least one dot, OR be
 *    "localhost" (handy for local testing) - guards against garbage like
 *    "http://a" passing as valid.
 *
 * @param {string} candidate
 * @returns {{ valid: boolean, reason?: string, normalized?: string }}
 */
function validateUrl(candidate) {
  if (typeof candidate !== 'string' || candidate.trim().length === 0) {
    return { valid: false, reason: 'URL is required.' };
  }

  const trimmed = candidate.trim();

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch (err) {
    return { valid: false, reason: 'That does not look like a valid URL.' };
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { valid: false, reason: 'Only http:// and https:// URLs are supported.' };
  }

  if (!parsed.hostname) {
    return { valid: false, reason: 'URL must include a host.' };
  }

  const isLocalhost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (!isLocalhost && !parsed.hostname.includes('.')) {
    return { valid: false, reason: 'URL host looks incomplete.' };
  }

  return { valid: true, normalized: parsed.toString() };
}

module.exports = { validateUrl };
