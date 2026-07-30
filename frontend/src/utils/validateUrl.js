// Client-side mirror of the server validation for instant feedback; the
// server still re-validates and remains the source of truth.
export function validateUrl(candidate) {
  if (typeof candidate !== 'string' || candidate.trim().length === 0) {
    return { valid: false, reason: 'Paste a URL to shorten.' };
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

  const isLocalhost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (!isLocalhost && !parsed.hostname.includes('.')) {
    return { valid: false, reason: 'URL host looks incomplete.' };
  }

  return { valid: true, normalized: parsed.toString() };
}
