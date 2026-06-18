# -----------------------------
# Base
# -----------------------------
FROM node:22-slim AS base
WORKDIR /app

RUN corepack enable \
    && corepack prepare pnpm@9.15.4 --activate \
    && npm install -g turbo@2


# -----------------------------
# Prune monorepo
# -----------------------------
FROM base AS pruner
COPY . .
RUN turbo prune @mindvalley-ai-advanced/admin --docker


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

RUN mkdir -p apps/admin/public

ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=${NEXT_PUBLIC_GOOGLE_CLIENT_ID}

ENV NEXT_TELEMETRY_DISABLED=1
RUN turbo run build --filter=@mindvalley-ai-advanced/admin...


# -----------------------------
# Runtime image
# -----------------------------
FROM node:22-slim AS runner
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 --ingroup nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/apps/admin/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/admin/.next/static ./apps/admin/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/admin/public ./apps/admin/public

USER nextjs

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3002
ENV HOSTNAME="0.0.0.0"

EXPOSE 3002
CMD ["node", "apps/admin/server.js"]
