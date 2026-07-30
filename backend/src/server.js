'use strict';

const path = require('path');
const { createApp } = require('./app');
const { LinkStore } = require('./store');

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const STATIC_DIR = process.env.STATIC_DIR || path.join(__dirname, '..', '..', 'frontend', 'dist');

const store = new LinkStore();
const app = createApp(store, { baseUrl: BASE_URL, staticDir: STATIC_DIR });

app.listen(PORT, () => {
  console.log(`URL shortener API listening on ${BASE_URL}`);
});
