---
prd: 'prd/blink-webinars/core-funnel.md'
feature: 'Core Funnel Stage 4 — Adaptive Sales Page (F7)'
started: 2026-06-12
status: completed
completed: 2026-06-12
current_step: 8
total_steps: 8
---

# Build Log: Core Funnel Stage 4

## Approved Plan

Stage 4 of the core funnel PRD. Covers F7 (Adaptive Sales Page).
Two variants: "Dropdown" (≥80% watch depth) and "Special" (<80%). Watch depth computed
from PROGRESS/COMPLETE events. CTA URL assembled server-side with UTM params.

### Step 1: Database Schema
- MODIFY `packages/database/prisma/schema.prisma` — add `salesPageConfig Json?` to `Webinar`
- Run db:migrate + db:generate

### Step 2: Shared Types, Schemas, DTOs
- MODIFY `packages/shared/src/types/webinar.ts` — add `SalesPageVariant` enum, `SalesPageVariantContent`, `SalesPageConfig` interfaces; extend `Webinar`
- MODIFY `packages/shared/src/schemas/webinar.schema.ts` — add `setSalesPageConfigSchema`, `getSalesPageSchema`, export input types
- MODIFY `packages/shared/src/dto/webinar.dto.ts` — add `SalesPageResponseDto`
- MODIFY `packages/shared/src/constants/api-routes.ts` — add `SALES_PAGE`

### Step 3: API — ViewerEvents domain
- MODIFY `viewer-events/repositories/viewer-events.repository.ts` — add `getViewerWatchData`
- MODIFY `viewer-events/services/viewer-events.service.ts` — delegate `getViewerWatchData`

### Step 4: API — Webinars domain
- MODIFY `routes/webinars.routes.ts` — add `SALES_PAGE`
- MODIFY `services/webinars.service.ts` — add `getSalesPage`, `setSalesPageConfig`
- MODIFY `controllers/webinars.controller.ts` — add GET + PATCH `/:id/sales-page`
- MODIFY `__tests__/webinars.service.spec.ts` — add tests

### Step 5: Web — API client
- MODIFY `apps/web/src/lib/api-client.ts` — add `webinars.getSalesPage`

### Step 6: Web — Sales pages
- CREATE `apps/web/src/app/webinars/[id]/sales/page.tsx`
- CREATE `apps/web/src/app/webinars/[id]/sales/loading.tsx`
- CREATE `apps/web/src/app/webinars/[id]/sales/error.tsx`

### Step 7: Web — Video player redirect
- MODIFY `apps/web/src/components/webinars/video-player.tsx` — add `onComplete?` prop
- MODIFY `apps/web/src/app/webinars/[id]/watch/page.tsx` — pass `onComplete` redirect

### Step 8: Verification
- pnpm turbo build
- pnpm turbo test

## Progress

- [x] Step 1: Database schema
- [x] Step 2: Shared types, schemas, DTOs
- [x] Step 3: ViewerEvents domain — getViewerWatchData
- [x] Step 4: Webinars domain — getSalesPage + setSalesPageConfig
- [x] Step 5: Web API client
- [x] Step 6: Web sales pages
- [x] Step 7: Video player onComplete + watch page redirect
- [x] Step 8: Verification — 20 suites, 140 tests passing (API); build clean across all packages
