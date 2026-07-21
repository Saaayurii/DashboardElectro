# Energy Analytics Dashboard

Dashboard for decomposing an aggregated electric grid load time series into trend, seasonality, and residual components.

The project is built as a private analytical workspace: a user signs in with demo credentials, opens the dashboard, navigates between analysis sections, switches language and theme, and reviews synthetic STL-style decomposition data on Recharts visualizations.

## Preview

Core screens implemented in the app:

- Demo login with lightweight authentication
- Private analytics area protected by middleware
- Collapsible sidebar navigation
- Overview page with operational metrics
- Data loading page
- Time series analysis page
- STL decomposition page
- Component visualization page
- Interactive "one day story" page with a synchronized hourly timeline and component explanation
- Model comparison page
- Reports page
- Settings page with theme controls

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js App Router |
| Language | TypeScript |
| Dev server | Turbopack |
| Styling | Tailwind CSS |
| Quality | Oxlint, tsgo, React Compiler |
| HTTP client | Axios |
| Client state | Zustand |
| Server state | TanStack Query |
| Charts | Recharts |
| Icons | Lucide React |
| Containerization | Docker, Docker Compose |
| Offline support | Web App Manifest, native Service Worker |

## Features

- Private route group under `/dashboard`
- Cookie-based demo auth through `POST /api/auth/login`
- Middleware redirect for unauthenticated users
- RU/EN interface dictionaries
- Light and dark theme switching
- Persisted UI settings through Zustand
- Collapsible desktop sidebar
- Mobile icon navigation
- Synthetic decomposition API for local development
- Responsive KPI cards, charts, tables, and panels
- Line, area, bar, composed, pie, and radar chart views
- SEO metadata, favicon, web app manifest, robots, sitemap, and Open Graph preview
- Installable PWA with a network-first navigation strategy and offline fallback
- Server-provided initial decomposition data for first render, with TanStack Query hydration
- Deferred overview chart chunk via `next/dynamic`
- App Router error boundaries, loading skeletons, and 404 views for global and dashboard scopes
- MAX messenger notifications for test and anomaly events
- Docker-ready standalone Next.js build

## Demo Credentials

```txt
Email:    demo@energy.local
Password: demo123
```

These values can be changed through environment variables.

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open:

```txt
http://127.0.0.1:3000
```

The dev script uses Turbopack:

```bash
next dev --turbo
```

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Local or container port for the Next.js server |
| `APP_HOST` | `127.0.0.1` | Host used by local `npm run dev` and `npm run start` |
| `NEXT_PUBLIC_API_BASE_URL` | empty | Optional public API base URL for Axios |
| `NEXT_PUBLIC_SITE_URL` | `http://127.0.0.1:3000` | Canonical URL used for metadata, sitemap, robots, and Open Graph |
| `DEMO_AUTH_EMAIL` | `demo@energy.local` | Demo login email |
| `DEMO_AUTH_PASSWORD` | `demo123` | Demo login password |
| `MAX_BOT_TOKEN` | empty | Secret token of the MAX chatbot |
| `MAX_CHAT_ID` | empty | MAX group chat or channel identifier for alerts |
| `MAX_USER_ID` | empty | MAX user identifier; used when `MAX_CHAT_ID` is empty |

Example:

```env
PORT=3000
APP_HOST=127.0.0.1
NEXT_PUBLIC_API_BASE_URL=
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000
DEMO_AUTH_EMAIL=demo@energy.local
DEMO_AUTH_PASSWORD=demo123
MAX_BOT_TOKEN=
MAX_CHAT_ID=
MAX_USER_ID=
```

## Scripts

```bash
npm run dev
```

Starts the development server with Turbopack.

```bash
npm run build
```

Creates a production build and runs TypeScript checks.

```bash
npm run start
```

Starts the production server after `npm run build`.

```bash
npm run lint
```

Runs Oxlint with correctness checks.

```bash
npm run lint:fix
```

Applies safe Oxlint fixes where available.

```bash
npm run typecheck
```

Runs the native TypeScript checker (`tsgo`). The stable `tsc` fallback is available as `npm run typecheck:tsc`.

React Compiler is enabled through `experimental.reactCompiler` in `next.config.ts` and is applied during Next.js builds.

## PWA and Performance

The application provides its own lightweight service worker at `public/sw.js`; no runtime PWA package is needed. In production it is registered after the page loads and caches static Next.js assets, icons, the manifest, and an offline screen. HTML navigation stays network-first, so protected routes and current application content are not served stale.

The dashboard routes render with deterministic decomposition data supplied by the server. TanStack Query receives this value as `initialData`, avoiding a duplicate browser request during hydration. The overview line chart is loaded with `next/dynamic` only after the dashboard client bundle has started, which keeps Recharts out of the initial overview chunk.

## Docker

Build and run:

```bash
docker compose up --build
```

The compose file reads the same env variables:

```bash
PORT=3000 docker compose up --build
```

Inside Docker, the app binds to `0.0.0.0` and exposes the configured `PORT`.

## App Routes

| Route | Purpose |
| --- | --- |
| `/login` | Demo sign-in page |
| `/dashboard` | Operational overview |
| `/dashboard/data` | Data loading and validation |
| `/dashboard/analysis` | Time series analysis |
| `/dashboard/decomposition` | STL decomposition dashboard |
| `/dashboard/visualization` | Component charts |
| `/dashboard/day-story` | Interactive hourly load walkthrough |
| `/dashboard/models` | Model comparison |
| `/dashboard/reports` | Report export cards |
| `/dashboard/settings` | Theme and app settings |

Unauthenticated users are redirected from `/dashboard/*` to `/login`.

## API Routes

### `POST /api/auth/login`

Accepts demo credentials and returns a token plus user profile.

Request:

```json
{
  "email": "demo@energy.local",
  "password": "demo123"
}
```

Response:

```json
{
  "token": "demo-token",
  "user": {
    "email": "demo@energy.local",
    "name": "Роман Павлович",
    "role": "Аналитик"
  }
}
```

### `GET /api/decomposition`

Returns synthetic decomposition data:

- source load series
- trend component
- seasonality component
- residual component
- model metrics

The data is generated locally and is suitable for UI development without an external backend.

## Project Structure

```txt
app/
  api/
    auth/login/
    decomposition/
  dashboard/
    analysis/
    data/
    decomposition/
    models/
    reports/
    settings/
    visualization/
  login/
components/
  dashboard-pages.tsx
  dashboard-shell.tsx
  decomposition-view.tsx
  providers.tsx
lib/
  api.ts
  i18n.ts
  store.ts
  types.ts
middleware.ts
Dockerfile
docker-compose.yml
```

## Architecture Notes

- `components/providers.tsx` wires TanStack Query and applies the persisted theme class.
- `components/dashboard-shell.tsx` owns the dashboard layout, sidebar, mobile navigation, language switcher, theme switcher, and logout action.
- `lib/store.ts` stores user state, locale, theme, and sidebar collapse state with Zustand persistence.
- `lib/api.ts` centralizes Axios calls.
- `middleware.ts` protects private dashboard routes using the `energy_auth` cookie.
- `app/api/decomposition/route.ts` generates deterministic synthetic series data for charts.

## Troubleshooting

### Internal Server Error after rebuilding

If the dev server was running while `.next` changed, stop the server and clear the build cache:

```bash
node -e "require('fs').rmSync('.next',{recursive:true,force:true})"
npm run dev
```

### File watcher limit on macOS

If you see watcher errors, run:

```bash
WATCHPACK_POLLING=true npm run dev
```

### Port or host issues

Change `.env.local`:

```env
PORT=3001
APP_HOST=127.0.0.1
```

Then restart the dev server.

## Production Checklist

Before using this as a real production application:

- Replace demo auth with a real auth provider.
- Move decomposition logic to a backend service or data pipeline.
- Add real dataset upload and validation.
- Add tests for auth middleware, API responses, and chart pages.
- Configure CI for `npm run build`.
