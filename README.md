# snip — a URL shortener

Paste a long URL, get back a short one that redirects to it.

## Stack

- **Backend:** Node.js + Express — a handful of small, single-purpose modules.
- **Storage:** an in-memory `Map`, flushed to a JSON file on write and reloaded on boot.
- **Frontend:** React (Vite) + Tailwind CSS.
- **Tests:** Jest + Supertest (backend).

## Running it

Two terminals for local development (frontend and backend hot-reload independently):

```bash
# Terminal 1 — API on :3000
cd backend
npm install
npm run dev

# Terminal 2 — UI on :5173
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`.

### Single process (production-style)

```bash
cd frontend && npm install && npm run build
cd ../backend && npm install && npm start
```

Express serves the built frontend and the API from one process on `http://localhost:3000`.

### Tests

```bash
cd backend
npm test
```

40 tests covering URL validation, short-code generation, the storage layer, and the API/redirect/stats flow.

## How it works

1. `POST /api/shorten { url, alias?, expiresIn? }` → validates the URL, generates a 6-character base62 code (or reuses one if this exact URL was already shortened), stores it, and returns the record: `{ code, shortUrl, longUrl, createdAt, expiresAt, visits, isCustomAlias }`.
2. `GET /:code` → looks up the code and issues a `302` redirect to the original URL. Expired codes return `410 Gone`; unknown codes `404`. The short link has no `/r/` or `/go/` prefix — what you share is exactly what's in the address bar.
3. `GET /api/links` → powers the "recent links" list in the UI.
4. `GET /api/stats` → returns aggregate totals computed from the store — `totalLinks`, `totalVisits`, and `topLink` (the most-clicked link, or `null` if nothing's been visited) — for the dashboard on the landing page.

Validation runs twice: client-side for instant feedback, and again server-side, because the API never trusts the browser.

## Scope

I kept this focused on the brief: a solid, well-tested core shortening flow with a clean UI. I deliberately left out user accounts and authentication — the spec doesn't call for multi-user support, and adding auth without a real need would trade clarity for surface area. The persistence layer is a small `LinkStore` class with a stable interface, so swapping the JSON file for a database (or adding user-scoped links later) is a change to one module rather than a rewrite.

## Project structure

```
backend/
  src/
    app.js               # Express app assembly (no server.listen — testable)
    server.js            # entrypoint: reads env, starts the HTTP listener
    store.js             # LinkStore: in-memory + JSON-file persistence
    routes/api.js        # /api/shorten, /api/links, /api/stats, DELETE /api/links/:code
    utils/validateUrl.js # URL validation rules
    utils/generateCode.js # base62 short-code generation
    __tests__/           # Jest + Supertest suites
frontend/
  src/
    App.jsx              # top-level state + composition
    api.js               # fetch wrapper for the backend
    components/          # Header, ShortenForm, ResultCard, RecentLinks, StatsStrip
    utils/validateUrl.js # client-side mirror of backend validation
```