'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { LinkStore } = require('../store');

function tempFilePath() {
  return path.join(os.tmpdir(), `link-store-test-${Date.now()}-${Math.random()}.json`);
}

describe('LinkStore', () => {
  let filePath;
  beforeEach(() => { filePath = tempFilePath(); });
  afterEach(() => { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); });

  test('save() creates a record', () => {
    const store = new LinkStore({ filePath });
    const record = store.save('https://example.com/path');
    expect(record.code).toBeTruthy();
    expect(record.longUrl).toBe('https://example.com/path');
    expect(record.visits).toBe(0);
    expect(record.expiresAt).toBeNull();
  });

  test('save() is idempotent for the same long URL', () => {
    const store = new LinkStore({ filePath });
    const first = store.save('https://example.com/page');
    const second = store.save('https://example.com/page');
    expect(second.code).toBe(first.code);
  });

  test('findByCode() retrieves a saved record', () => {
    const store = new LinkStore({ filePath });
    const record = store.save('https://example.com/page');
    expect(store.findByCode(record.code)).toEqual(record);
    expect(store.findByCode('doesnotexist')).toBeNull();
  });

  test('recordVisit() increments visits', () => {
    const store = new LinkStore({ filePath });
    const record = store.save('https://example.com/page');
    store.recordVisit(record.code);
    store.recordVisit(record.code);
    expect(store.findByCode(record.code).visits).toBe(2);
  });

  test('persists and reloads from disk', () => {
    const store = new LinkStore({ filePath });
    const record = store.save('https://example.com/persisted');
    const reloaded = new LinkStore({ filePath });
    expect(reloaded.findByCode(record.code).longUrl).toBe('https://example.com/persisted');
  });

  test('all() returns newest first', () => {
    const store = new LinkStore({ filePath });
    const a = store.save('https://example.com/a');
    const b = store.save('https://example.com/b');
    const codes = store.all().map((r) => r.code);
    expect(codes[0]).toBe(b.code);
    expect(codes[1]).toBe(a.code);
  });

  // --- Custom alias ---
  test('save() accepts a custom alias', () => {
    const store = new LinkStore({ filePath });
    const record = store.save('https://example.com/alias', { alias: 'my-brand' });
    expect(record.code).toBe('my-brand');
    expect(record.isCustomAlias).toBe(true);
    expect(store.findByCode('my-brand').longUrl).toBe('https://example.com/alias');
  });

  test('save() throws ALIAS_TAKEN when alias is already in use', () => {
    const store = new LinkStore({ filePath });
    store.save('https://example.com/first', { alias: 'taken' });
    expect(() => store.save('https://example.com/second', { alias: 'taken' }))
      .toThrow(expect.objectContaining({ code: 'ALIAS_TAKEN' }));
  });

  test('save() throws INVALID_ALIAS for bad characters', () => {
    const store = new LinkStore({ filePath });
    expect(() => store.save('https://example.com/bad', { alias: 'has spaces' }))
      .toThrow(expect.objectContaining({ code: 'INVALID_ALIAS' }));
  });

  // --- Expiry ---
  test('save() with ttlSeconds sets expiresAt', () => {
    const store = new LinkStore({ filePath });
    const record = store.save('https://example.com/expiring', { ttlSeconds: 3600 });
    expect(record.expiresAt).toBeTruthy();
    expect(new Date(record.expiresAt) > new Date()).toBe(true);
  });

  test('findByCode() returns null for an expired link', () => {
    const store = new LinkStore({ filePath });
    const record = store.save('https://example.com/expired', { ttlSeconds: -1 }); // already in the past
    expect(store.findByCode(record.code)).toBeNull();
  });

  test('all() excludes expired links', () => {
    const store = new LinkStore({ filePath });
    store.save('https://example.com/live');
    store.save('https://example.com/dead', { ttlSeconds: -1 });
    const codes = store.all().map((r) => r.longUrl);
    expect(codes).toContain('https://example.com/live');
    expect(codes).not.toContain('https://example.com/dead');
  });

  // --- Deletion ---
  test('delete() removes a link', () => {
    const store = new LinkStore({ filePath });
    const record = store.save('https://example.com/delete-me');
    expect(store.delete(record.code)).toBe(true);
    expect(store.findByCode(record.code)).toBeNull();
  });

  test('delete() returns false for unknown code', () => {
    const store = new LinkStore({ filePath });
    expect(store.delete('doesnotexist')).toBe(false);
  });
});
