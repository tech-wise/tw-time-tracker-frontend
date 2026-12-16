# Developer runbook — TW Time Tracker frontend

Full stack setup (API + web + Mailpit + seeded logins) lives in the sibling API repo:

**[`../tw-time-tracker-nest/RUNBOOK.md`](../tw-time-tracker-nest/RUNBOOK.md)**

## Quick start (web only)

Prerequisite: Nest API Compose stack is already up (`tw-time-tracker-nest_default` network exists).

```sh
cd ~/tw-time-tracker-frontend
docker compose up --build
```

App: [http://localhost:5173](http://localhost:5173)  
API (via Vite proxy): `/api` → Nest on the Docker network.

### Host Vite (optional)

```sh
npm ci
npm run dev
```

Proxies `/api` to `http://127.0.0.1:3000` by default.

### Stale `node_modules` volume

After adding packages (e.g. `@mui/material`):

```sh
docker compose exec web npm ci
docker compose restart web
```
