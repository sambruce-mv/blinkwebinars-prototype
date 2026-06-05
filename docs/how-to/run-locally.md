# How to Run Locally

Three approaches for running the project locally. The hybrid approach is recommended for the best development experience.

## Recommended: Docker Infra + Native Apps

Run PostgreSQL and Redis in Docker, but run the Node.js apps natively. This gives you fast hot-reload for all apps while avoiding the need to install and manage database services.

**Start infrastructure:**

```bash
docker compose -f docker/docker-compose.yml up postgres redis -d
```

**Verify containers are healthy:**

```bash
docker compose -f docker/docker-compose.yml ps
```

Both `mv-postgres` and `mv-redis` should show `healthy` status.

**Start all apps:**

```bash
pnpm dev
```

Or start individual apps:

```bash
pnpm --filter api dev       # API only (port 3001)
pnpm --filter web dev       # Web only (port 3000)
pnpm --filter admin dev     # Admin only (port 3002)
```

**Stop infrastructure when done:**

```bash
docker compose -f docker/docker-compose.yml down          # Stop containers, keep data
docker compose -f docker/docker-compose.yml down -v       # Stop containers and delete data
```

## Alternative: Full Docker

Run everything in Docker, including the API, Web, and Admin apps.

```bash
docker compose -f docker/docker-compose.yml up
```

> **Note**: Only the API has a volume mount for source code hot-reload (`apps/api/src` is mounted). Web and Admin changes require rebuilding:
> ```bash
> docker compose -f docker/docker-compose.yml up --build web admin
> ```

## Alternative: Fully Native

Install PostgreSQL and Redis directly on your machine.

**macOS (Homebrew):**

```bash
brew install postgresql@16 redis
brew services start postgresql@16
brew services start redis
```

**Then run the setup script and start apps:**

```bash
./scripts/setup.sh
pnpm dev
```

## Database Management

| Command | Description |
|---------|-------------|
| `pnpm db:generate` | Regenerate the Prisma client after schema changes |
| `pnpm db:migrate` | Run pending migrations (development) |
| `pnpm db:seed` | Seed the database with sample data |
| `pnpm db:reset` | Drop all tables, re-run migrations, and reseed |
| `pnpm db:studio` | Open Prisma Studio (visual database browser) at `http://localhost:5555` |

All database commands run against the `DATABASE_URL` in `apps/api/.env.local` (or the database package). The default connection string points to `localhost:5432`, which works with both Docker and native PostgreSQL.
