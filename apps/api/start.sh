#!/bin/sh

echo "Running database migrations..."

# Cloud SQL Auth Proxy socket may not be ready immediately on container start.
# Retry up to 5 times with a 3-second delay between attempts.
MIGRATION_OK=0
for attempt in 1 2 3 4 5; do
  if node node_modules/prisma/build/index.js migrate deploy 2>&1; then
    MIGRATION_OK=1
    break
  fi
  echo "Migration attempt $attempt/5 failed"
  [ "$attempt" -lt 5 ] && sleep 3
done

[ "$MIGRATION_OK" -eq 0 ] && echo "WARNING: Migrations failed after 5 attempts. Starting server anyway."

echo "Seeding database if empty..."
node dist/seed.js || echo "Seed step failed (non-fatal), continuing..."

echo "Starting API server..."
exec node dist/main
