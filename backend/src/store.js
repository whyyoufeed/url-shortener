'use strict';

const fs = require('fs');
const path = require('path');
const { generateCode } = require('./utils/generateCode');

class LinkStore {
  constructor({ filePath, codeLength = 6, maxCodeAttempts = 5 } = {}) {
    this.filePath = filePath || path.join(__dirname, '..', 'data', 'links.json');
    this.codeLength = codeLength;
    this.maxCodeAttempts = maxCodeAttempts;
    this.byCode = new Map();
    this.byLongUrl = new Map();
    this._seq = 0;
    this._load();
  }

  _load() {
    try {
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      const records = JSON.parse(raw);
      records.forEach((record) => {
        this.byCode.set(record.code, record);
        this.byLongUrl.set(record.longUrl, record);
        this._seq = Math.max(this._seq, record.seq || 0);
      });
    } catch (err) {
      this.byCode = new Map();
      this.byLongUrl = new Map();
    }
  }

  _persist() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const records = Array.from(this.byCode.values());
    fs.writeFileSync(this.filePath, JSON.stringify(records, null, 2));
  }

  /**
   * @param {string} longUrl
   * @param {object} opts
   * @param {string} [opts.alias]      - custom short code (e.g. "my-brand")
   * @param {number} [opts.ttlSeconds] - seconds until the link expires
   */
  save(longUrl, { alias, ttlSeconds } = {}) {
    // A requested alias bypasses idempotency — the caller wants a new code.
    if (!alias) {
      const existing = this.byLongUrl.get(longUrl);
      if (existing && !this._isExpired(existing)) return existing;
    }

    if (alias) {
      if (!/^[A-Za-z0-9_-]{1,32}$/.test(alias)) {
        throw Object.assign(new Error('Alias must be 1–32 characters: letters, numbers, - and _ only.'), { code: 'INVALID_ALIAS' });
      }
      if (this.byCode.has(alias)) {
        throw Object.assign(new Error('That alias is already taken.'), { code: 'ALIAS_TAKEN' });
      }
    }

    let code = alias;
    if (!code) {
      let attempts = 0;
      do {
        code = generateCode(this.codeLength);
        attempts += 1;
        if (attempts > this.maxCodeAttempts) this.codeLength += 1;
      } while (this.byCode.has(code));
    }

    this._seq += 1;
    const record = {
      code,
      longUrl,
      createdAt: new Date().toISOString(),
      visits: 0,
      seq: this._seq,
      // Only store expiresAt if a TTL was given — null means never expires.
      expiresAt: ttlSeconds ? new Date(Date.now() + ttlSeconds * 1000).toISOString() : null,
      isCustomAlias: !!alias,
    };

    this.byCode.set(code, record);
    this.byLongUrl.set(longUrl, record);
    this._persist();
    return record;
  }

  _isExpired(record) {
    return record.expiresAt && new Date(record.expiresAt) < new Date();
  }

  findByCode(code) {
    const record = this.byCode.get(code) || null;
    if (!record) return null;
    if (this._isExpired(record)) return null; // treat expired as not found
    return record;
  }

  findByLongUrl(longUrl) {
    return this.byLongUrl.get(longUrl) || null;
  }

  recordVisit(code) {
    const record = this.byCode.get(code);
    if (!record) return null;
    record.visits += 1;
    this._persist();
    return record;
  }

  delete(code) {
    const record = this.byCode.get(code);
    if (!record) return false;
    this.byCode.delete(code);
    this.byLongUrl.delete(record.longUrl);
    this._persist();
    return true;
  }

  all() {
    const now = new Date();
    return Array.from(this.byCode.values())
      .filter((r) => !r.expiresAt || new Date(r.expiresAt) > now) // hide expired from list
      .sort((a, b) => b.seq - a.seq);
  }

  clear() {
    this.byCode.clear();
    this.byLongUrl.clear();
  }
}

module.exports = { LinkStore };
