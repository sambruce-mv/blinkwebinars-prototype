# Docker Architecture

## Local Development

`docker/docker-compose.yml` runs:
- **PostgreSQL 16** — Primary database (default port 5432)
- **Redis 7** — Cache/session store (default port 6379)
- **API** — NestJS app with source mount for hot reload (default port 3001)
- **Web** — Next.js consumer app (default port 3000)
- **Admin** — Next.js admin app (default port 3002)

All services connect via the `mindvalley-network` Docker network.

## Port Auto-Resolution

This monorepo is designed as a reusable template. When multiple projects run on the same machine, default ports (5432, 6379, 3001) will conflict. The setup script automatically handles this.

### How it works

`scripts/setup.sh` includes a `find_available_port()` function that checks each default port using `lsof`. If a port is occupied, it increments until a free port is found. Resolved ports are written to `docker/.env` and injected into each app's `.env.local`.

`docker-compose.yml` reads host ports from environment variables with defaults:
```yaml
ports:
  - '${POSTGRES_HOST_PORT:-5432}:5432'   # host:container
```

Container-internal ports (right side of `:`) never change — only the host-facing port adapts.

### Port variables

| Variable | Default | Used by |
|---|---|---|
| `POSTGRES_HOST_PORT` | 5432 | PostgreSQL |
| `REDIS_HOST_PORT` | 6379 | Redis |
| `API_HOST_PORT` | 3001 | NestJS API |
| `WEB_HOST_PORT` | 3000 | Next.js web app |
| `ADMIN_HOST_PORT` | 3002 | Next.js admin app |

### Idempotent re-runs

On subsequent runs, `setup.sh` detects the existing `docker/.env` and reuses its ports instead of re-resolving. This prevents port drift across restarts. To force re-resolution, delete `docker/.env` and re-run the script.

## Multi-Stage Builds

Each app uses a multi-stage Dockerfile:
1. **base** — Node.js 22 Alpine with pnpm
2. **deps** — Install dependencies (lockfile-based)
3. **builder** — Build the application
4. **production** — Minimal runtime image

## Staging/Production

Overlay files (`docker-compose.staging.yml`, `docker-compose.production.yml`) override the base config:
- Use production build targets
- Set `NODE_ENV` appropriately
- Apply resource limits (production)
- External databases (not containerized)
