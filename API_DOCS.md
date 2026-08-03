# API Documentation

Base URL (local): `http://localhost:5000/api`

Authenticated routes expect `Authorization: Bearer <accessToken>`. The refresh token is a separate httpOnly cookie set automatically by `/auth/login` and `/auth/register` — it is never exposed to JS and is sent automatically by the browser on same-site requests.

All responses are JSON with the shape `{ success: boolean, ...data }` on success, or `{ success: false, message, errors? }` on failure.

---

## Auth — `/auth`

| Method | Path | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/register` | – | `{ username, email, password, country? }` | Create account, returns `{ accessToken, user }`, sets refresh cookie |
| POST | `/login` | – | `{ email, password }` | Returns `{ accessToken, user }`, sets refresh cookie |
| POST | `/logout` | – | – | Clears refresh cookie & invalidates stored refresh token |
| POST | `/refresh` | cookie | – | Exchanges refresh cookie for a new `{ accessToken }` |
| POST | `/forgot-password` | – | `{ email }` | Generates reset token; in dev, returned as `devResetToken` |
| POST | `/reset-password` | – | `{ token, password }` | Sets a new password from a valid reset token |
| PUT | `/change-password` | ✓ | `{ currentPassword, newPassword }` | Changes password while logged in |

## Users — `/users` (all require auth)

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/profile` | – | Current user + level progress |
| PUT | `/profile` | `{ username?, country?, language? }` | Update basic fields |
| DELETE | `/profile` | – | Permanently delete account |
| PUT | `/avatar` | multipart `avatar` file | Upload/replace avatar (2MB max, image types only) |
| PUT | `/cosmetics` | `{ activeTheme?, activeTileSkin?, activeAvatarFrame? }` | Equip owned cosmetics |

## Games — `/games` (all require auth)

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/start` | `{ mode, difficulty?, timeLimitSeconds? }` | Starts a new round; `mode` ∈ `daily\|unlimited\|practice\|timed\|survival` |
| GET | `/daily/status` | – | Whether the user already played today's daily word |
| GET | `/history?page=&limit=&mode=` | – | Paginated completed-game history |
| GET | `/stats` | – | Aggregate stats + guess distribution for charts |
| GET | `/archive` | – | Last 60 daily-word dates, each flagged with the user's `status` (`won`/`lost`/`null`) if attempted |
| POST | `/archive/start` | `{ date: 'YYYY-MM-DD' }` | Starts (or resumes) a round for a specific past daily word. Doesn't affect live streak/games-played stats |
| GET | `/:id` | – | Current state of a specific game (for resuming) |
| POST | `/:id/guess` | `{ guess }` | Validates the guess against the dictionary, then evaluates it and returns per-letter feedback; reveals the word only once the game ends |
| POST | `/:id/forfeit` | – | Force-ends a game as a loss (used for timed-mode timeouts), same stats/XP pipeline as a normal loss |
| POST | `/:id/hint` | – | Reveals one unrevealed correct letter position |
| GET | `/:id/analysis` | – | WordleBot-style per-guess scoring for a completed game |

**Guess response shape:**
```json
{
  "success": true,
  "result": [{ "letter": "c", "status": "absent" }, ...],
  "status": "in-progress | won | lost",
  "attemptsRemaining": 4,
  "word": "crane",              // only present when status !== in-progress
  "xpEarned": 34,                // only present when the game just ended
  "coinsEarned": 12,
  "unlockedAchievements": ["first_win"],
  "statsUpdate": {
    "gamesPlayed": 12, "gamesWon": 8, "winPercentage": 67,
    "currentStreak": 3, "highestStreak": 5,
    "guessDistribution": { "1": 0, "2": 1, "3": 2, "4": 3, "5": 1, "6": 1 },
    "xp": 340, "level": 2, "coins": 180
  }
}
```
`statsUpdate` is only present once a game ends, and carries everything the post-game stats screen needs (Played/Win %/Streaks + guess distribution) without a second request. A `400` with `"Not a valid word"` is returned instead of a normal guess response if the submitted word isn't in the dictionary and isn't the actual answer — this does **not** consume an attempt.

**Analysis response shape:**
```json
{
  "success": true,
  "analysis": {
    "perGuess": [
      { "guess": "crane", "candidatesBefore": 50, "candidatesAfter": 4, "score": 87, "rating": "Great" }
    ],
    "overallScore": 82,
    "hintsUsed": 0
  }
}
```
Each guess's score compares how much it narrowed the remaining candidate word pool against the best any word in that pool could have achieved from the same starting position — not just whether the player got lucky. `overallScore` averages per-guess scores, minus an 8-point penalty per hint used.

## Leaderboard — `/leaderboard`

| Method | Path | Auth | Query | Description |
|---|---|---|---|---|
| GET | `/global` | – | `sort=xp\|wins\|streak`, `page`, `limit` | Global ranking |
| GET | `/weekly` | – | – | Rolling 7-day wins, aggregated from `Game` |
| GET | `/monthly` | – | – | Rolling 30-day wins |
| GET | `/country/:country` | – | `sort` | Ranking scoped to a country |
| GET | `/friends` | ✓ | – | Ranking scoped to the user's friend list |

## Achievements — `/achievements`

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | ✓ | All achievement definitions, each with an `unlocked` flag for the current user |

## Store — `/store` (all require auth)

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/` | – | All active items, each with an `owned` flag |
| POST | `/:key/purchase` | – | Deducts coins and adds the item to the user's inventory |

## Custom puzzles — `/custom-puzzles` (all require auth)

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/` | `{ word, clue? }` | Creates a shareable puzzle (`word` 4-7 letters, no dictionary check — creators can use names or made-up words), returns a 6-character `code` |
| GET | `/mine` | – | Puzzles the current user has created, with play counts |
| GET | `/:code` | – | Looks up a puzzle's metadata by its share code (word is never included) |
| POST | `/:code/start` | – | Starts a round on a shared puzzle |

## Admin — `/admin` (all require auth + `role: admin`)

| Method | Path | Description |
|---|---|---|
| GET | `/dashboard` | User/game/word counts, today's activity, win/loss totals |
| GET | `/users?search=&page=&limit=` | Paginated user list |
| PUT | `/users/:id` | Update `{ role, isBanned, coins, xp }` |
| DELETE | `/users/:id` | Delete a user |
| GET | `/words?difficulty=&language=` | List words |
| POST | `/words` | Add one word |
| POST | `/words/bulk` | `{ words: [{ word, difficulty, category?, language? }] }` |
| PUT | `/words/:id` | Edit a word |
| DELETE | `/words/:id` | Delete a word |
| GET/POST/PUT/DELETE | `/achievements[/:id]` | Full CRUD on achievement definitions |
| GET/POST/PUT/DELETE | `/store[/:id]` | Full CRUD on store items |
| GET/POST/PUT/DELETE | `/themes[/:id]` | Full CRUD on theme definitions |

---

## Error format

```json
{
  "success": false,
  "message": "Human-readable summary",
  "errors": [{ "field": "email", "message": "A valid email is required" }]
}
```

`errors` is only present on `express-validator` failures (400s from auth routes).
