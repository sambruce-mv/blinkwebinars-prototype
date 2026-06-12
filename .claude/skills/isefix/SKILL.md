---
name: isefix
description: Diagnose and fix an Internal Server Error (ISE) in the BlinkLife dev environment. Use this skill when the user reports an Internal Server Error, a 500, a blank or crashing page, the API throwing, or a dev server that won't start, and asks to fix or debug it. Reads the running logs, finds the root cause, fixes it, and verifies.
---

# isefix — Fix an Internal Server Error

Diagnose and fix an Internal Server Error. Run these steps in order:

1. **Check API logs** — look at the running dev server output for errors, stack traces, and failed requests. This is the source of truth.

2. **Diagnose the root cause** from the logs. Common causes:
   - `EADDRINUSE` → stale processes on ports. Kill all processes on ports 3100, 3101, 3102, 3103 with `lsof -ti :3100,:3101,:3102,:3103 | xargs kill -9`
   - `ENOENT` on `.next` files → corrupted cache. Run `rm -rf apps/web/.next` and/or `rm -rf apps/admin/.next`
   - Prisma errors (missing column/table/relation) → unapplied migrations. Run `pnpm db:migrate` or `pnpm db:reset` (ask user before reset since it drops data)
   - Prisma client mismatch → run `pnpm db:generate`
   - Missing env vars → check `.env` against `.env.local.example`
   - Docker/Redis not running → check `pg_isready -h localhost -p 5433` and `redis-cli ping`

3. **Apply the fix** based on diagnosis.

4. **Restart if needed** — kill stale port processes then run `pnpm dev` in background.

5. **Verify** — confirm the API is responding with `curl -s http://localhost:3101/api/v1/health | head -20`

Report back to the user what the issue was and what you did to fix it. Keep it brief.
