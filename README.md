# TW Time Tracker — frontend

React + Vite UI for TW Time Tracker. Talks to the Nest API under `/api` (proxied in development).

## Setup

See the developer runbook:

- Full stack (API + web): [`../tw-time-tracker-nest/RUNBOOK.md`](../tw-time-tracker-nest/RUNBOOK.md)
- Frontend-only notes: [RUNBOOK.md](./RUNBOOK.md)

```sh
# With the API Compose stack already running:
docker compose up --build
```

App: [http://localhost:5173](http://localhost:5173)

## Scripts

```sh
npm run dev      # Vite dev server
npm run build    # production build
npm run preview  # preview production build
npm run lint     # ESLint
```
