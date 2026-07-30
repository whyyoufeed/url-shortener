'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { createApiRouter } = require('./routes/api');

function createApp(store, { baseUrl = 'http://localhost:3000', staticDir } = {}) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Throttle the write path only; redirects stay fast and unlimited.
  const shortenLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 30,                   // 30 shortens per IP per window
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests — try again in a few minutes.' },
  });
  app.use('/api/shorten', shortenLimiter);

  app.use('/api', createApiRouter(store, baseUrl));

  if (staticDir && fs.existsSync(staticDir)) {
    app.use(express.static(staticDir));
    app.get('/', (req, res) => res.sendFile(path.join(staticDir, 'index.html')));
  }

  // Redirect: 404 if the code is unknown, 410 if it existed but expired.
  app.get('/:code', (req, res, next) => {
    const code = req.params.code;

    const raw = store.byCode ? store.byCode.get(code) : null;
    if (!raw) return next();

    const record = store.findByCode(code); // returns null if expired
    if (!record) {
      return res.status(410).json({ error: 'This link has expired.' });
    }

    store.recordVisit(code);
    return res.redirect(302, record.longUrl);
  });

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.use((req, res) => res.status(404).json({ error: 'Not found.' }));

  return app;
}

module.exports = { createApp };
