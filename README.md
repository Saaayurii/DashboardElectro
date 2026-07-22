# NILM Energy Analytics Dashboard

Frontend for the `lithium91/nilm_decomp` FastAPI service. It trains and operates a weak-supervision NILM model that decomposes aggregate electrical power into individual appliance power curves.

The project is built as a private analytical workspace: a user signs in with demo credentials, selects server-side CSV datasets, configures nominal appliance powers, trains a NILM model, runs inference and mining-detection scenarios, and downloads generated CSV results.

## Preview

Core screens implemented in the app:

- Demo login with lightweight authentication
- Private analytics area protected by middleware
- Collapsible sidebar navigation
- Overview page with operational metrics
- Data loading page
- Server-side CSV dataset catalog
- NILM training with nominal appliance powers
- Appliance-level inference and predicted power curves
- Model metrics, loss curve, and actual-vs-reconstructed balance
- GPU/ASIC mining-detection scenario
- Interactive "one day story" page with a synchronized hourly timeline and component explanation
- Generated CSV export flow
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
- Next.js server proxy for the external NILM API, avoiding browser CORS coupling
- Responsive KPI cards, forms, training, balance, appliance, and mining charts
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
| `NILM_API_BASE_URL` | `http://127.0.0.1:8000` | Base URL of separately deployed `nilm_decomp` FastAPI service |
| `NEXT_PUBLIC_SITE_URL` | `http://127.0.0.1:3000` | Canonical URL used for metadata, sitemap, robots, and Open Graph |
| `DEMO_AUTH_EMAIL` | `demo@energy.local` | Demo login email |
| `DEMO_AUTH_PASSWORD` | `demo123` | Demo login password |
| `MAX_BOT_TOKEN` | empty | Secret token of the MAX chatbot |
| `MAX_CHAT_ID` | empty | MAX group chat or channel identifier for alerts |
| `MAX_USER_ID` | empty | MAX user identifier; used when `MAX_CHAT_ID` is empty |
| `POSTGRES_DB` | `energy_analytics` | Database name reserved for future authentication |
| `POSTGRES_USER` | `energy` | PostgreSQL user reserved for future authentication |
| `POSTGRES_PASSWORD` | `energy_local_only` | PostgreSQL password for local development |
| `POSTGRES_PORT` | `5432` | Host port for PostgreSQL |

Example:

```env
PORT=3000
APP_HOST=127.0.0.1
NILM_API_BASE_URL=http://127.0.0.1:8000
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000
DEMO_AUTH_EMAIL=demo@energy.local
DEMO_AUTH_PASSWORD=demo123
MAX_BOT_TOKEN=
MAX_CHAT_ID=
MAX_USER_ID=
POSTGRES_DB=energy_analytics
POSTGRES_USER=energy
POSTGRES_PASSWORD=energy_local_only
POSTGRES_PORT=5432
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

The NILM frontend calls the external FastAPI service through the server-side `/api/nilm/*` proxy. The Python backend runs independently and owns TensorFlow training, CSV validation, model artifacts, generated CSV buffers, and temporary download links.

## Docker

Build and run:

```bash
docker compose up --build
```

The compose file reads the same env variables:

```bash
PORT=3000 docker compose up --build
```

Inside Docker, the app binds to `0.0.0.0` and exposes the configured `PORT`. Compose also starts PostgreSQL 16 with a persistent `postgres_data` volume. It is prepared for future authentication only: the current app neither creates an auth schema nor reads user credentials from the database.

## App Routes

| Route | Purpose |
| --- | --- |
| `/login` | Demo sign-in page |
| `/dashboard` | Operational overview |
| `/dashboard/data` | Server-side CSV datasets |
| `/dashboard/analysis` | NILM model training |
| `/dashboard/decomposition` | Appliance-level inference |
| `/dashboard/models` | Saved NILM model details |
| `/dashboard/mining` | GPU/ASIC mining detection |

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
    "role": "Full-stack разработчик"
  }
}
```

### `GET` / `POST /api/nilm/*`

The frontend provides a server-side pass-through to the separately deployed NILM backend without exposing `NILM_API_BASE_URL` in the browser:

- `GET /api/nilm/api/v1/datasets`
- `POST /api/nilm/api/v1/datasets/upload` - multipart CSV upload with the `file` field
- `POST /api/nilm/api/v1/model/train`
- `GET /api/nilm/api/v1/model`
- `POST /api/nilm/api/v1/model/inference`
- `POST /api/nilm/api/v1/model/inference-real`
- `POST /api/nilm/api/v1/model/mining-detection`
- `GET /api/nilm/api/v1/downloads/{id}`

## Project Structure

```txt
app/
  api/
    auth/login/
    nilm/[...path]/
  dashboard/
    analysis/
    data/
    decomposition/
    models/
  login/
components/
  nilm-workspace.tsx
  nilm-charts.tsx
  nilm-overview.tsx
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
- `app/api/nilm/[...path]/route.ts` forwards API and CSV download requests to the independently deployed FastAPI service.
- `lib/api.ts` centralizes the typed NILM API calls.
- `middleware.ts` protects private dashboard routes using the `energy_auth` cookie.
- `nilm_decomp` owns data validation, TensorFlow training, artifacts, generated CSV buffers, and download TTL.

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

### NILM API unavailable

Set `NILM_API_BASE_URL` to the public base URL of `nilm_decomp`, without appending `/api/v1`:

```env
NILM_API_BASE_URL=https://nilm-api.example.ru
```

The frontend uses `/api/nilm/*` as a server-side proxy, so the FastAPI service does not need browser CORS configuration.

## Production Checklist

Before using this as a real production application:

- Replace demo auth with a real auth provider.
- Configure `NILM_API_BASE_URL` for the separately deployed backend.
- Replace demo auth with production auth before exposing training endpoints.
- Add tests for auth middleware, API responses, and chart pages.
- Configure CI for `npm run build`.
