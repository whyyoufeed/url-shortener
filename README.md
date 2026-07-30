# snip — a URL shortener

A small full-stack URL shortener: paste a long URL, get back a short one
that redirects to it. Built for a take-home assessment, so this README
also doubles as a walkthrough of how it's put together and why.

## Stack

- **Backend:** Node.js + Express. No framework magic — a handful of
  small, single-purpose modules.
- **Storage:** an in-memory `Map`, flushed to a JSON file on write and
  reloaded on boot. See "Why not a real database?" below.
- **Frontend:** React (Vite) + Tailwind CSS.
- **Tests:** Jest + Supertest (backend only — see "What I'd add next").

## Running it

You need two terminals for local development (frontend and backend hot-reload
independently):

```bash
# Terminal 1 — API on :3000
cd backend
npm install
npm run dev

# Terminal 2 — UI on :5173, proxies API calls to :3000
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`.

### Running it as a single process (production-style)

```bash
cd frontend && npm install && npm run build
cd ../backend && npm install && npm start
```

Express serves the built frontend and the API from one process on
`http://localhost:3000` — no separate dev server, no CORS.

### Running the tests

```bash
cd backend
npm test
```

30 tests covering URL validation, short-code generation, the storage
layer, and the API/redirect flow end to end.

## How it works

1. `POST /api/shorten { url }` → validates the URL, generates a 6-character
   base62 code (or reuses one if this exact URL was already shortened),
   stores the pair, and returns `{ code, shortUrl, longUrl }`.
2. `GET /:code` → looks up the code and issues a `302` redirect to the
   original URL. The short link has no `/r/` or `/go/` prefix — what you
   share is exactly what's in the address bar.
3. `GET /api/links` → powers the "recent links" list in the UI (bonus,
   not required — see below).

### Validation

A URL is accepted if it parses as an absolute URL, uses `http:` or
`https:`, and has a real-looking host (or is `localhost`, for testing).
This is enforced **twice**: once client-side for instant feedback, and
again server-side, because client-side validation is a UX nicety, not
a security boundary — the API never trusts the browser.

## Project structure

```
backend/
  src/
    app.js              # Express app assembly (no server.listen here — testable)
    server.js            # entrypoint: reads env, starts the HTTP listener
    store.js              # LinkStore: in-memory + JSON-file persistence
    routes/api.js          # /api/shorten, /api/links, /api/links/:code
    utils/validateUrl.js    # URL validation rules
    utils/generateCode.js    # base62 short-code generation
    __tests__/                # Jest + Supertest suites
frontend/
  src/
    App.jsx                 # top-level state + composition
    api.js                   # fetch wrapper for the backend
    components/               # Header, ShortenForm, ResultCard, RecentLinks
    utils/validateUrl.js        # client-side mirror of backend validation
```
