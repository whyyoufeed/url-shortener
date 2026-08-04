'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const request = require('supertest');

const { createApp } = require('../app');
const { LinkStore } = require('../store');

function tempFilePath() {
  return path.join(os.tmpdir(), `link-store-api-test-${Date.now()}-${Math.random()}.json`);
}

describe('URL shortener API', () => {
  let app;
  let filePath;

  beforeEach(() => {
    filePath = tempFilePath();
    const store = new LinkStore({ filePath });
    app = createApp(store, { baseUrl: 'http://localhost:3000' });
  });

  afterEach(() => {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  });

  describe('POST /api/shorten', () => {
    test('shortens a valid URL', async () => {
      const res = await request(app)
        .post('/api/shorten')
        .send({ url: 'https://www.example.com/a/really/long/path?with=query&params=here' });

      expect(res.status).toBe(201);
      expect(res.body.shortUrl).toMatch(/^http:\/\/localhost:3000\/[A-Za-z0-9]{6}$/);
      expect(res.body.shortUrl.length).toBeLessThan(
        'https://www.example.com/a/really/long/path?with=query&params=here'.length
      );
    });

    test('rejects a missing URL', async () => {
      const res = await request(app).post('/api/shorten').send({});
      expect(res.status).toBe(400);
      expect(res.body.error).toBeTruthy();
    });

    test('rejects an invalid URL', async () => {
      const res = await request(app).post('/api/shorten').send({ url: 'not a url' });
      expect(res.status).toBe(400);
    });

    test('rejects a disallowed scheme', async () => {
      const res = await request(app)
        .post('/api/shorten')
        .send({ url: 'javascript:alert(1)' });
      expect(res.status).toBe(400);
    });

    test('returns the same short code for the same long URL', async () => {
      const first = await request(app)
        .post('/api/shorten')
        .send({ url: 'https://example.com/repeat' });
      const second = await request(app)
        .post('/api/shorten')
        .send({ url: 'https://example.com/repeat' });

      expect(second.body.code).toBe(first.body.code);
    });
  });

  describe('GET /:code', () => {
    test('redirects to the original URL', async () => {
      const shorten = await request(app)
        .post('/api/shorten')
        .send({ url: 'https://example.com/target-page' });

      const res = await request(app).get(`/${shorten.body.code}`);
      expect(res.status).toBe(302);
      expect(res.headers.location).toBe('https://example.com/target-page');
    });

    test('returns 404 for an unknown code', async () => {
      const res = await request(app).get('/doesnotexist');
      expect(res.status).toBe(404);
    });

    test('counts visits', async () => {
      const shorten = await request(app)
        .post('/api/shorten')
        .send({ url: 'https://example.com/counted' });

      await request(app).get(`/${shorten.body.code}`);
      await request(app).get(`/${shorten.body.code}`);

      const lookup = await request(app).get(`/api/links/${shorten.body.code}`);
      expect(lookup.body.visits).toBe(2);
    });
  });

  describe('GET /api/links', () => {
    test('lists all shortened links', async () => {
      await request(app).post('/api/shorten').send({ url: 'https://example.com/one' });
      await request(app).post('/api/shorten').send({ url: 'https://example.com/two' });

      const res = await request(app).get('/api/links');
      expect(res.body.links).toHaveLength(2);
    });
  });

  describe('GET /api/stats', () => {
    test('aggregates total links and visits', async () => {
      const a = await request(app).post('/api/shorten').send({ url: 'https://example.com/a' });
      await request(app).post('/api/shorten').send({ url: 'https://example.com/b' });
      // visit the first link twice
      await request(app).get(`/${a.body.code}`);
      await request(app).get(`/${a.body.code}`);

      const res = await request(app).get('/api/stats');
      expect(res.status).toBe(200);
      expect(res.body.totalLinks).toBe(2);
      expect(res.body.totalVisits).toBe(2);
      expect(res.body.topLink).toEqual({ code: a.body.code, visits: 2 });
    });

    test('reports no top link when nothing has been visited', async () => {
      await request(app).post('/api/shorten').send({ url: 'https://example.com/unvisited' });
      const res = await request(app).get('/api/stats');
      expect(res.body.topLink).toBeNull();
    });
  });

  describe('GET /health', () => {
    test('reports ok', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });
});
