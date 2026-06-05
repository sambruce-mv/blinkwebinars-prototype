#!/bin/bash
set -e

echo "Resetting database..."

# Reset and reseed
pnpm --filter @mindvalley-ai-advanced/database db:reset

echo "Database reset complete."
