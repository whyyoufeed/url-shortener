'use strict';

const { generateCode, ALPHABET } = require('../utils/generateCode');

describe('generateCode', () => {
  test('defaults to a 6-character code', () => {
    expect(generateCode()).toHaveLength(6);
  });

  test('respects a custom length', () => {
    expect(generateCode(10)).toHaveLength(10);
  });

  test('only uses URL-safe base62 characters', () => {
    const code = generateCode(50);
    for (const char of code) {
      expect(ALPHABET.includes(char)).toBe(true);
    }
  });

  test('produces different codes across calls (extremely unlikely to collide)', () => {
    const codes = new Set(Array.from({ length: 200 }, () => generateCode()));
    // Not a strict guarantee, but with 62^6 possibilities, 200 unique
    // draws colliding is astronomically unlikely and would indicate a bug.
    expect(codes.size).toBe(200);
  });
});
