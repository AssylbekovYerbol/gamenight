# GameNight

Board-game catalog + game-night planner. Search 120 games, save favorites, create game nights, build a lineup for each night and **simulate** it (agenda, end time, fit score, warnings).

## Features

- **Games catalog (primary entity, 120 records)** – API-side search, 7 filters, 6 sort fields, pagination with page size. Everything lives in URL query params (`useSearchParams`), debounced search, stale/out-of-order responses ignored.
- **Game nights (secondary entity, full CRUD)** – create, read (realtime), update, delete; validation, loading, error and success toasts; stored per user in Firestore, so data survives reload and re-login.
- **Plan the night (custom business feature)** – add games to a night, reorder them, run the simulation. It writes the result to the night and shows an agenda with start times, a score, a verdict and warnings (wrong player count, heavy game late in the evening, marathon length, no variety).
- **Auth** – Firebase email/password: signup (email, password confirmation, ≥8 chars + number + special char), login, logout, persistent session, protected routes, profile page.
- **Personalization** – favorites: local for guests, Firestore for users (guest favorites are merged on login). A user can only read their own data (`firestore.rules`).
- **Dashboard** – 6 calculated statistics, 3 breakdowns (click a bar to open the catalog filtered by that category), range filter (all/upcoming/past).
- **PWA** – manifest, service worker (app shell precache, cache-first assets, network-first API), offline page, online/offline badge, Install button.

## Project structure

```
api/                 Vercel serverless Games API (api/games.js + api/_lib/games.js)
public/              manifest, service worker (sw.js), offline.html, icons
src/
  pages/             one file per page (Home, About, Login, Signup, GamesList, GameDetails,
                     Dashboard, Nights, NightDetails, Profile, NotFound)
  components/        reusable UI (cards, forms, filters, pagination, states, layout)
  hooks/             useDebounce, useFetch, useGameFilters, useNights, useFavoritesStore, useOnlineStatus, useInstallPrompt
  context/           AuthContext, FavoritesContext, ToastContext
  services/          gamesService (REST), authService, nightsService, favoritesService (Firestore),
                     nightPlanner (pure business logic), storage (the only localStorage access), models (JSDoc schemas)
  utils/ config/ styles/
```

## Setup

```bash
npm install
cp .env.example .env     # fill in the Firebase values
npm run dev              # http://localhost:5173 (the Games API runs as a Vite middleware)
```

### Firebase
1. Create a project at https://console.firebase.google.com.
2. **Authentication → Sign-in method → Email/Password → enable.**
3. **Firestore Database → create**, then paste `firestore.rules` into the Rules tab and publish.
4. Project settings → Your apps → Web app → copy the config into `.env`.
5. After deploying, add your Vercel domain under **Authentication → Settings → Authorized domains**.

### Environment variables

| Name | Description |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `<project>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_STORAGE_BUCKET` | storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | sender id |
| `VITE_FIREBASE_APP_ID` | app id |

## Deploy (Vercel)

Push to GitHub → import the repo in Vercel (framework: Vite) → add the six env variables → deploy. `vercel.json` rewrites SPA routes to `index.html` and `/api/games/:id` to the function. Test PWA install, offline navigation and reconnect **on the deployed HTTPS URL**.

## API documentation

All endpoints are `GET`, JSON. Game model: `id, title, designer, year, minPlayers, maxPlayers, playTime, complexity (1-5), category, mechanic, rating, price, description`.

| Endpoint | Description |
|---|---|
| `/api/games` | Paginated list: `{ data, total, page, pageSize, totalPages }` |
| `/api/games/:id` | One game, `404 { error }` for an unknown id |
| `/api/games/stats` | Catalog aggregates (total, avg rating, by category, by complexity) |

List query params: `q`, `category`, `mechanic`, `players`, `maxTime`, `maxComplexity`, `minRating`, `sort` (`title|rating|year|playTime|complexity|price`), `order` (`asc|desc`), `page`, `pageSize` (1–120), `ids` (comma-separated).

Firestore data (per user, see `src/services/models.js`):
- `users/{uid}/favorites/{gameId}` → `{ gameId, addedAt }`
- `users/{uid}/nights/{nightId}` → `{ title, date, location, players, notes, lineup: number[], result }`

## How to test the PWA

1. Open the deployed site, browse a few pages and games (this fills the caches).
2. DevTools → Application → Service Workers: it is *activated*. Manifest: no errors. Click **Install app**.
3. Application → Network → *Offline* (or airplane mode) and reload: the shell opens, the badge shows *Offline*, visited game lists/details come from the cache; unseen data shows the offline message.
4. Switch back online: the badge turns green and data refreshes (network-first).
5. Cache invalidation: change `VERSION` in `public/sw.js` – old caches are removed on activate.
