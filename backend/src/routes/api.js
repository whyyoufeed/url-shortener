'use strict';

const express = require('express');
const { validateUrl } = require('../utils/validateUrl');

function createApiRouter(store, baseUrl) {
  const router = express.Router();

  // POST /api/shorten
  router.post('/shorten', (req, res) => {
    const { url, alias, expiresIn } = req.body || {};
    const result = validateUrl(url);
    if (!result.valid) return res.status(400).json({ error: result.reason });

    const ttlSeconds = parseTtl(expiresIn);

    let record;
    try {
      record = store.save(result.normalized, {
        alias: alias?.trim() || undefined,
        ttlSeconds,
      });
    } catch (err) {
      if (err.code === 'ALIAS_TAKEN') return res.status(409).json({ error: err.message });
      if (err.code === 'INVALID_ALIAS') return res.status(400).json({ error: err.message });
      throw err;
    }

    return res.status(201).json(formatRecord(record, baseUrl));
  });

  // GET /api/links
  router.get('/links', (req, res) => {
    const links = store.all().map((r) => formatRecord(r, baseUrl));
    return res.json({ links });
  });

  // GET /api/links/:code
  router.get('/links/:code', (req, res) => {
    const record = store.findByCode(req.params.code);
    if (!record) return res.status(404).json({ error: 'Short link not found.' });
    return res.json(formatRecord(record, baseUrl));
  });

  // DELETE /api/links/:code
  router.delete('/links/:code', (req, res) => {
    const deleted = store.delete(req.params.code);
    if (!deleted) return res.status(404).json({ error: 'Short link not found.' });
    return res.json({ deleted: true });
  });

  return router;
}

// Converts an option string like "1h", "7d" into seconds, or null for never.
function parseTtl(expiresIn) {
  if (!expiresIn || expiresIn === 'never') return null;
  const units = { h: 3600, d: 86400 };
  const match = String(expiresIn).match(/^(\d+)([hd])$/);
  if (!match) return null;
  return parseInt(match[1], 10) * units[match[2]];
}

function formatRecord(record, baseUrl) {
  return {
    code: record.code,
    shortUrl: `${baseUrl}/${record.code}`,
    longUrl: record.longUrl,
    createdAt: record.createdAt,
    expiresAt: record.expiresAt,
    visits: record.visits,
    isCustomAlias: record.isCustomAlias,
  };
}

module.exports = { createApiRouter };
