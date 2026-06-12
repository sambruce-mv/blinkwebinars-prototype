# -----------------------------
# Base
# -----------------------------
FROM node:22-slim AS base
WORKDIR /app

RUN apt-get update -y \
    && apt-get install -y openssl --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable \
    && corepack prepare pnpm@9.15.4 --activate \
    && npm install -g turbo@2


# -----------------------------
# Prune monorepo
# -----------------------------
FROM base AS pruner
COPY . .
RUN turbo prune @mindvalley-ai-advanced/api --docker


# -----------------------------
# Install dependencies
# -----------------------------
FROM base AS deps
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml

RUN pnpm install --frozen-lockfile


# -----------------------------
# Build application
# -----------------------------
FROM deps AS builder
COPY --from=pruner /app/out/full/ .

# prisma generate loads prisma.config.ts which calls env('DATABASE_URL') — it never
# connects at generate time, but the config loader throws if the var is absent.
# Provide a dummy value so the build succeeds; the real URL is injected at runtime.
ARG DATABASE_URL="postgresql://build:build@localhost:5432/build?schema=public"
ENV DATABASE_URL=$DATABASE_URL

RUN turbo run build --filter=@mindvalley-ai-advanced/api...

# Create production bundle — pnpm deploy includes generated/client automatically
# because it lives in the database package source tree (declared in its `files` field)
RUN pnpm deploy --filter=@mindvalley-ai-advanced/api --prod /prod/api


# -----------------------------
# Runtime image
# -----------------------------
FROM node:22-slim AS runner
WORKDIR /app

RUN apt-get update -y \
    && apt-get install -y openssl --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 --ingroup nodejs nestjs

COPY --from=builder --chown=nestjs:nodejs /prod/api .
COPY --from=builder --chown=nestjs:nodejs /app/apps/api/start.sh .
COPY --from=builder --chown=nestjs:nodejs /app/apps/api/prisma.config.ts .
RUN chmod +x start.sh

USER nestjs

ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME="0.0.0.0"

EXPOSE 3001

CMD ["sh", "start.sh"]
