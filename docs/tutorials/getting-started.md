# Getting Started

This tutorial walks you through setting up the Mindvalley AI Advanced project from scratch. By the end, you will have the API (with Swagger docs), Web app, and Admin dashboard running locally with sample data.

## What You Will Set Up

- PostgreSQL and Redis running in Docker
- NestJS API serving REST endpoints on port 3001
- Next.js Web app on port 3000
- Next.js Admin dashboard on port 3002
- Database seeded with sample users and posts

## Prerequisites

### Required

**Homebrew** (macOS)

The setup script uses Homebrew to auto-install tools. If you don't have it:

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

**Git**

```bash
git --version
# Any recent version works
```

**Docker Desktop**

Install from [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/). After installing, verify Docker is running:

```bash
docker info
# Should print system info without errors
```

### Installed automatically by setup script

The following are installed for you by `scripts/setup.sh` — no manual setup needed:

- **nvm** — Node version manager
- **Node.js 22 LTS** — installed and activated via nvm
- **pnpm 9.15+** — package manager
- **gcloud CLI** — Google Cloud authentication (via Homebrew)
- **psql** — PostgreSQL client for database debugging (via Homebrew)
- **redis-cli** — Redis client for cache debugging (via Homebrew)

### Optional

- **Mobile development tools** (Xcode, Android Studio) — see [Set Up Mobile App](../how-to/setup-mobile.md)
- **Pinecone and OpenAI accounts** — only needed for document search and RAG features. See [Environment Variables](../reference/env-vars.md#when-conditional-variables-become-required)

## Step 1: Clone the Repository

```bash
git clone <repo-url>
cd mindvalley-ai-advanced
```

Verify you are in the right directory:

```bash
ls turbo.json
# Should print: turbo.json
```

## Step 2: Run the Setup Script

```bash
source scripts/setup.sh
```

> **Important**: Use `source` (not `./scripts/setup.sh`) so that nvm and Node version changes persist in your terminal.

The script performs these steps automatically:
1. Checks Docker is installed
2. Installs nvm, Node.js 22 LTS, and pnpm if missing
3. Installs `gcloud`, `psql`, and `redis-cli` via Homebrew if missing
4. Runs `gcloud auth application-default login` if not already authenticated (opens browser)
5. Installs all dependencies with `pnpm install`
6. Generates `.env.local` files for each app (api, web, admin) with pre-configured dev values
7. Patches stale placeholder values in existing `.env.local` files (safe to re-run)
8. Prompts for optional API keys (Pinecone, OpenAI, E2E) — press Enter to skip any
9. Generates `docker/.env` with auto-detected ports (avoids conflicts with existing services)
10. Starts PostgreSQL and Redis in Docker (if not already running) and waits for them to be healthy
11. Generates the Prisma client
12. Runs database migrations and seeds sample data

When successful, you should see output ending with:

```
Seeding database...
Seed complete.
{ adminUser: 'admin@mindvalley.com', regularUser: 'user@mindvalley.com' }
```

> **Tip**: The container group name in Docker Desktop defaults to your repo folder name. To change it, edit `COMPOSE_PROJECT_NAME` in `docker/.env`.

## Step 3: Configure Search Services (Optional)

> **Note**: The setup script already prompts for Pinecone and OpenAI keys. If you entered them during setup, skip this step.

Document search and RAG features require Pinecone and OpenAI API keys. If you skip this step, only the `/search` and `/documents` endpoints are affected — all other endpoints work normally.

Set these in `apps/api/.env.local`:

```
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_INDEX=mindvalley-ai-advanced
OPENAI_API_KEY=your-openai-api-key
```

For detailed setup instructions, see:
- [Setting Up Pinecone](../reference/env-vars.md#setting-up-pinecone-free-tier)
- [Setting Up OpenAI](../reference/env-vars.md#setting-up-openai)

## Step 4: Start All Services

```bash
pnpm dev
```

This starts the API, Web, and Admin apps concurrently. Wait until all three report they are ready.

## Step 5: Verify Everything Works

Open these URLs in your browser:

| Service | URL | What You Should See |
|---------|-----|-------------------|
| API (Swagger) | [http://localhost:3001/api/docs](http://localhost:3001/api/docs) | Interactive API documentation |
| Web | [http://localhost:3000](http://localhost:3000) | Consumer web application |
| Admin | [http://localhost:3002](http://localhost:3002) | Admin dashboard |

Verify the API health endpoint from the terminal:

```bash
curl -s http://localhost:3001/api/v1/health
```

Expected response:

```json
{"data":{"status":"ok"}}
```

## Step 6: Create an Admin User (Optional)

The seed data includes two users with placeholder auth UIDs (`seed-admin-uid` and `seed-user-uid`). These cannot be used to sign in with real credentials.

To get a real admin account:

1. Start the Web app and sign up with an email and password
2. Open Prisma Studio to update the user's role:
   ```bash
   pnpm db:studio
   ```
3. In Prisma Studio (opens at `http://localhost:5555`), find your user in the `User` table
4. Change the `role` field from `USER` to `ADMIN`
5. Save the change
6. Sign in to the Admin dashboard at [http://localhost:3002](http://localhost:3002)

## Mobile Setup (Optional)

The mobile app has different prerequisites (Xcode, Android Studio, CocoaPods, JDK) and its own setup flow. See [Set Up Mobile App](../how-to/setup-mobile.md).

## Troubleshooting

### Docker won't start or containers fail

- Ensure Docker Desktop is running: `docker info` should succeed
- The setup script auto-detects available ports, so conflicts are rare. If issues persist, check `docker/.env` for the assigned ports and verify they are free:
  ```bash
  lsof -i :5432    # Default PostgreSQL port
  lsof -i :6379    # Default Redis port
  ```
  To change ports, edit `docker/.env` and re-run the setup script.

### setup.sh fails at migrations

The script automatically starts PostgreSQL and Redis in Docker and waits for them to be healthy. If migrations still fail:

1. Verify Docker Desktop is running: `docker info`
2. Check for port conflicts: `lsof -i :5432` (PostgreSQL) and `lsof -i :6379` (Redis)
3. Check container status: `docker compose -f docker/docker-compose.yml ps`
4. Run migrations manually:
   ```bash
   export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mindvalley_ai_advanced?schema=public
   pnpm db:migrate
   pnpm db:seed
   ```

### Prisma errors ("Cannot find module" or "PrismaClientInitializationError")

Regenerate the Prisma client:

```bash
pnpm db:generate
```

### Auth returns 401 on all endpoints

- Verify you have run `gcloud auth application-default login`
- Check that `GCP_PROJECT_ID` is set in `apps/api/.env.local` (pre-configured by setup script)
- See [Configure Authentication](../how-to/configure-auth.md#verification) for verification steps

### Port already in use

Find and stop the process using the port:

```bash
lsof -i :3001    # API
lsof -i :3000    # Web
lsof -i :3002    # Admin
```

Or change the port in the app's `.env.local` file.

### Node.js version mismatch

The project requires Node.js 22 LTS. The setup script installs nvm and Node 22 automatically, but changes only persist if you used `source`:

```bash
source scripts/setup.sh   # Re-run to fix nvm/Node in current terminal
node --version             # Verify: v22.x.x
```

### pnpm peer dependency errors

Ensure you are using pnpm 9.15+:

```bash
pnpm --version
```

If you see peer dependency warnings during install, they are typically non-blocking. If install fails, try:

```bash
pnpm install --force
```

## Next Steps

- [Your First CRUD Feature](./first-crud.md) — Add a new resource end-to-end
- [Adding an API Endpoint](./adding-endpoint.md) — Add endpoints to an existing domain
- [Run Locally](../how-to/run-locally.md) — Alternative ways to run the project
