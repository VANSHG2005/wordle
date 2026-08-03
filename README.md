# Wordly — A Modern Wordle-Inspired Word Game

A full-stack word-guessing game built with **React + Vite** on the frontend and **Node/Express + MongoDB** on the backend. Includes JWT auth, five game modes, XP/leveling, achievements, a cosmetics store, themeable UI, leaderboards, a puzzle archive, custom puzzle sharing, and an admin panel for managing words and users. Every feature is free — there is no paywall or premium tier.

> **Scope note (read this first):** This was built as a genuinely working full-stack app rather than a wall of empty stub files. To keep every included feature real and functional, a few of the more infrastructure-heavy "bonus" items from the original spec are intentionally **not** implemented, and are called out explicitly in [What's not included](#whats-not-included) below along with notes on how you'd add them.

---

## Table of contents

- [Features implemented](#features-implemented)
- [What's not included](#whats-not-included)
- [Tech stack](#tech-stack)
- [Folder structure](#folder-structure)
- [Installation](#installation)
- [Environment variables](#environment-variables)
- [Seeding the database](#seeding-the-database)
- [Running the app](#running-the-app)
- [API overview](#api-overview)
- [Game logic notes](#game-logic-notes)
- [Security](#security)
- [Deployment](#deployment)

---

## Features implemented

**Auth**: register, login, logout, JWT access tokens + httpOnly refresh-token cookie, forgot/reset password (dev-mode token return since no email provider is wired up), change password, edit profile, avatar upload, delete account, protected routes, admin role gate.

**Game modes**: Daily Word (same word for everyone, deterministic per-day seed), Unlimited, Practice (easy/normal/hard/expert = 4/5/6/7 letters), Timed (60/90/120s), Survival (keep winning until you lose, round counter). All gameplay is **server-authoritative** — the secret word never reaches the client until the round ends, so results can't be inspected via devtools mid-game.

**Puzzle archive**: replay any of the last 60 daily words. Doesn't touch live streak/games-played stats, so it can't be used to farm streaks.

**Guess analysis**: a WordleBot-style breakdown available after every completed game — each guess gets a 0-100 score based on how much it narrowed the remaining candidate words compared to the best any word in the pool could have done, plus an overall skill score.

**Custom puzzle creation & sharing**: pick any word (4-7 letters), get a short share code / link (`/puzzle/CODE`) anyone with an account can play.

**Real dictionary validation**: guesses are checked against an actual English dictionary (~2,700-8,500 words per length, sourced from the `hunspell-en-us` word list — see [Game logic notes](#game-logic-notes)) rather than just a length check. A guess that isn't a real word is rejected *without* consuming an attempt, matching real Wordle behavior. The word that's actually the answer is always accepted even if it's obscure or (for custom puzzles) not a dictionary word at all.

**Gameplay**: physical + on-screen keyboard, flip/shake/pop animations (Framer Motion), correct/present/absent coloring, duplicate-letter handling via a proper two-pass evaluation algorithm, hint system (reveals one unrevealed correct letter position), confetti on win, and a stats-first completion screen (Played / Win % / Streaks, guess distribution, a link into the guess analysis, a prompt to create a custom puzzle, and a **Continue** button for every replayable mode). The board and keyboard size themselves to the viewport (`vh`/`vw`-based, not fixed pixels), so gameplay never requires scrolling regardless of screen size or word length.

**Progression**: XP + leveling curve, coin economy, streaks (current/highest), guess distribution, fastest win, favorite mode, achievement badges (data-driven, checked server-side after every completed game). Coin/XP/level changes are pushed into the logged-in user's state the moment a game ends, so the navbar and profile update immediately — no reload required.

**Leaderboards**: global (sortable by XP / wins / streak), rolling weekly and monthly (aggregated from game history), by country, and friends (friend list scaffolding included on the User model).

**Store & cosmetics**: coin-purchasable themes, tile skins, keyboard skins, avatar frames, profile borders, and victory effects, with ownership tracked per user and equip endpoints.

**Themes**: Light, Dark, Blue, Cyberpunk, Neon, Forest, Ocean, Sunset — implemented as CSS custom-property sets toggled via `data-theme`, persisted to `localStorage`.

**Admin panel**: dashboard stats, user management (search, ban/unban, promote/demote, delete), word management (add/edit/delete/bulk upload/filter by difficulty), plus backend CRUD routes for achievements/store items/themes (the frontend ships Users + Words + Dashboard tabs; the other CRUD endpoints are ready to wire into the same tab pattern).

**Code quality**: layered backend (routes → controllers → models, shared middleware/validators/utils), reusable frontend UI kit, custom hooks, a single Axios instance with token-refresh interceptor, lazy-loaded routes with a skeleton fallback, centralized error handling, pagination on list endpoints, and environment-based config throughout.

## What's not included

These require real external infrastructure to function (a socket server, a push service, an email provider, etc.) — building the UI around them without that infrastructure would just be decoration, so they're left as documented extension points instead of fake features:

- **Realtime multiplayer (Socket.io)** — the spec lists this as a bonus item. The `Game` model and REST game engine are structured so a `multiplayer` mode could reuse `evaluateGuess`/`wordEngine` inside a Socket.io namespace, but no socket server is wired up.
- **Actual email sending** — forgot-password generates and stores a real hashed token with expiry, but instead of emailing it, the API returns it directly in the response in non-production mode (clearly labeled `devResetToken`). Wire in SES/SendGrid/Postmark in `authController.js` → `forgotPassword` for production.
- **Full Hindi / Spanish / French / German dictionaries** — the `Word` model and admin UI fully support a `language` field and non-English words, but only English has a populated answer list and guess-validation dictionary. Add more via the admin bulk-upload tool; guesses in unseeded languages are accepted on length alone until a dictionary is added (see `utils/dictionary.js`).
- **PWA / offline play, push notifications, referral rewards, spin wheel / lucky box, realtime friend chat** — these are genuine standalone subsystems (service workers, push infrastructure, a real-time transport). Not stubbed with fake UI; flagged here instead.

Everything else from the spec is implemented and working end-to-end.

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18, Vite, React Router, Tailwind CSS, Framer Motion, Chart.js, Lucide icons, React Hot Toast |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB |
| Auth | JWT (short-lived access token + httpOnly refresh cookie) |
| Security | Helmet, express-rate-limit, express-mongo-sanitize, express-validator, bcrypt |

## Folder structure

```
wordle-game/
├─ backend/
│  ├─ config/          # db connection, multer upload config
│  ├─ controllers/     # request handlers, one file per resource
│  ├─ routes/          # express routers
│  ├─ middleware/      # auth, admin gate, error handler, validation
│  ├─ models/          # Mongoose schemas
│  ├─ utils/           # word engine, dictionary validation, xp system, achievement engine, jwt helpers
│  ├─ validators/      # express-validator chains
│  ├─ data/            # answer word lists + guess-validation dictionary
│  ├─ seed/            # database seed script
│  └─ server.js
└─ frontend/
   └─ src/
      ├─ components/    # layout/, game/, ui/, charts/
      ├─ pages/         # one file per route
      ├─ context/       # Auth, Theme, Game providers (Context API)
      ├─ hooks/         # useAuth, useGame, useTheme, useKeyboardInput, useLocalStorage
      ├─ services/      # axios-based API abstraction, one file per resource
      └─ utils/         # emoji-grid share helper
```

## Installation

Requires **Node.js 18+** and a running **MongoDB** instance (local or Atlas).

```bash
# 1. Clone / unzip the project, then install both apps
cd backend && npm install
cd ../frontend && npm install
```

## Environment variables

Copy the example files and fill them in:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

`backend/.env`:

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/wordle
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=15m
JWT_REFRESH_SECRET=replace_with_a_different_long_random_string
JWT_REFRESH_EXPIRE=7d
CLIENT_URL=http://localhost:5173
BCRYPT_SALT_ROUNDS=10
ADMIN_EMAIL=admin@wordle.local
ADMIN_PASSWORD=Admin@12345
```

`frontend/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

## Seeding the database

Populates answer word lists (220 4-letter, 260 5-letter, 200 6-letter, 150 7-letter words), 9 achievements, 12 store items, 8 themes, one admin account, 5 sample users with randomized stats, and one sample custom puzzle:

```bash
cd backend
npm run seed
```

Admin login after seeding: whatever you set `ADMIN_EMAIL` / `ADMIN_PASSWORD` to (defaults shown above).
Sample user password: `Password@123` (see `seed/seed.js` for the sample usernames/emails).

## Running the app

```bash
# Terminal 1
cd backend
npm run dev        # nodemon, http://localhost:5000

# Terminal 2
cd frontend
npm run dev         # vite, http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` to `localhost:5000`, so no CORS config is needed locally beyond what's already in `server.js`.

## API overview

See [API_DOCS.md](./API_DOCS.md) for the full endpoint reference. Quick summary:

| Resource | Base path |
|---|---|
| Auth | `/api/auth` |
| Users | `/api/users` |
| Games | `/api/games` |
| Leaderboard | `/api/leaderboard` |
| Achievements | `/api/achievements` |
| Store | `/api/store` |
| Custom puzzles | `/api/custom-puzzles` |
| Admin | `/api/admin` |

## Game logic notes

- **Duplicate letters** are handled with the standard two-pass Wordle algorithm (`utils/wordEngine.js`): exact matches are resolved first and removed from the pool, then remaining letters are checked against what's left — so a guess like `SPEED` against the answer `ERASE` correctly marks only as many `E`s as actually remain unmatched.
- **Daily word** is deterministic: a simple string hash of `YYYY-MM-DD` picks an index into the sorted 5-letter word list, so every player gets the same word without needing a persisted "word of the day" document that could be tampered with.
- **Guess validation** (`utils/dictionary.js`) checks submitted guesses against a real dictionary. The word lists in `data/dictionary.js` were generated from the `hunspell-en-us` package's base word file (`/usr/share/hunspell/en_US.dic`, filtered to lowercase alphabetic entries so proper nouns/abbreviations are excluded), bucketed by length: ~2,775 four-letter words up to ~8,483 seven-letter words. This is intentionally much larger and less curated than the *answer* pool (`data/words.js`) — like real Wordle, a guess can be any real word even if it's too obscure to ever be selected as the actual answer. The correct answer itself is always accepted regardless of dictionary membership, since custom puzzles let a creator pick literally any word.
- **Answer variety**: the curated answer pool (`data/words.js`) was expanded from ~40-50 words per length to 150-260, blending hand-picked common words with a larger dictionary sample biased toward common letter frequency. On top of that, random-mode word selection (Unlimited/Practice/Timed/Survival) excludes each player's last 25 words played at that difficulty (`utils/wordEngine.js` → `getRandomWordAvoidingRecent`), so back-to-back rounds — especially Survival, which plays many rounds in quick succession — very rarely repeat.
- **XP/coins** scale with mode, number of attempts used, and are reduced by hint usage — see `utils/xpSystem.js`. The frontend's `GameContext` pushes updated coins/XP/level into the logged-in user's state as soon as a game ends (see `context/GameContext.jsx`), so UI that shows those values (navbar, profile) updates immediately instead of only after a reload.
- **Achievements** are evaluated server-side immediately after a game ends (`utils/achievementEngine.js`), so they can't be spoofed from the client.

## Security

Helmet, CORS locked to `CLIENT_URL`, MongoDB operator sanitization (`express-mongo-sanitize`), input validation on all auth routes (`express-validator`), bcrypt password hashing, short-lived JWT access tokens with a separate httpOnly refresh-token cookie, per-route + global rate limiting, and file-type/size limits on avatar uploads.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md).
