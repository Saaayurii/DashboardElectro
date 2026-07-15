# Energy Analytics Dashboard

Next.js + TypeScript + Turbopack + Tailwind dashboard for decomposition of an aggregated electric grid load time series.

## Stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- Axios
- Zustand
- TanStack Query
- Recharts
- Lightweight demo auth
- RU/EN i18n
- Light/dark theme
- Docker and Docker Compose

## Demo Auth

Use these credentials:

```txt
email: demo@energy.local
password: demo123
```

The private route is `/dashboard`. Unauthenticated users are redirected to `/login`.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Turbopack is enabled through:

```bash
next dev --turbo
```

If your machine hits a file watcher limit, use:

```bash
WATCHPACK_POLLING=true npm run dev
```

## Production Build

```bash
npm run build
npm run start
```

## Docker

```bash
docker compose up --build
```

Open `http://localhost:3000`.

## API Routes

- `POST /api/auth/login` accepts demo credentials and returns a demo token.
- `GET /api/decomposition` returns a synthetic STL-style decomposition dataset for charts.

## App Routes

- `/dashboard` - overview
- `/dashboard/data` - data loading
- `/dashboard/analysis` - time series analysis
- `/dashboard/decomposition` - STL decomposition
- `/dashboard/visualization` - component visualization
- `/dashboard/models` - model comparison
- `/dashboard/reports` - reports
- `/dashboard/settings` - settings and theme switcher

## Project Structure

```txt
app/
  api/
  dashboard/
  login/
components/
lib/
Dockerfile
docker-compose.yml
```
