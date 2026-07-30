'use strict';

const { validateUrl } = require('../utils/validateUrl');

describe('validateUrl', () => {
  test('accepts a normal https URL', () => {
    const result = validateUrl('https://www.example.com/some/path?query=1');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('https://www.example.com/some/path?query=1');
  });

  test('accepts a normal http URL', () => {
    const result = validateUrl('http://example.com');
    expect(result.valid).toBe(true);
  });

  test('trims surrounding whitespace', () => {
    const result = validateUrl('   https://example.com  ');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('https://example.com/');
  });

  test('rejects an empty string', () => {
    expect(validateUrl('').valid).toBe(false);
  });

  test('rejects undefined / non-string input', () => {
    expect(validateUrl(undefined).valid).toBe(false);
    expect(validateUrl(null).valid).toBe(false);
    expect(validateUrl(42).valid).toBe(false);
  });

  test('rejects a string with no scheme', () => {
    expect(validateUrl('www.example.com').valid).toBe(false);
  });

  test('rejects unsupported schemes', () => {
    expect(validateUrl('ftp://example.com/file').valid).toBe(false);
    expect(validateUrl('javascript:alert(1)').valid).toBe(false);
    expect(validateUrl('mailto:test@example.com').valid).toBe(false);
  });

  test('rejects a host with no dot (and not localhost)', () => {
    expect(validateUrl('http://notarealhost').valid).toBe(false);
  });

  test('allows localhost for local testing', () => {
    expect(validateUrl('http://localhost:3000').valid).toBe(true);
    expect(validateUrl('http://127.0.0.1:8080').valid).toBe(true);
  });

  test('rejects garbage strings', () => {
    expect(validateUrl('not a url at all').valid).toBe(false);
    expect(validateUrl('just some text').valid).toBe(false);
  });
});
