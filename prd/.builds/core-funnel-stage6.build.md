---
prd: 'prd/blink-webinars/core-funnel.md'
feature: 'Core Funnel Stage 6 — Admin Funnel Dashboard (F9)'
started: 2026-06-12
status: completed
completed: 2026-06-12
current_step: 15
total_steps: 15
---

# Build Log: Core Funnel Stage 6

## Approved Plan

Stage 6 of the core funnel PRD. Covers F9 (Admin Funnel Dashboard).
No DB schema changes. No new production dependencies.

Funnel stats via `groupBy(['eventType','viewerId'])` + JS reduce (no raw SQL).
Viewer timeline endpoint already exists; not re-implemented.

### Step 1: Shared types & schemas
- MODIFY `packages/shared/src/types/webinar.ts` — add FunnelStepData, EmailStats, FunnelStats, ViewerSummary
- MODIFY `packages/shared/src/schemas/webinar.schema.ts` — add listWebinarViewersSchema

### Step 2: ViewerEvents repository — getFunnelEventCounts
- MODIFY `apps/api/src/domains/viewer-events/repositories/viewer-events.repository.ts`

### Step 3: ViewerEvents service — getFunnelStats
- MODIFY `apps/api/src/domains/viewer-events/services/viewer-events.service.ts`

### Step 4: Webinars service — getFunnelStats delegate
- MODIFY `apps/api/src/domains/webinars/services/webinars.service.ts`

### Step 5: Webinars controller + DTO + routes
- MODIFY `apps/api/src/domains/webinars/controllers/webinars.controller.ts`
- CREATE `apps/api/src/domains/webinars/models/funnel-stats.dto.ts`
- MODIFY `apps/api/src/domains/webinars/routes/webinars.routes.ts`

### Step 6: Viewers repository — findManyByWebinar
- MODIFY `apps/api/src/domains/viewers/repositories/viewers.repository.ts`

### Step 7: Viewers service — findManyByWebinar
- MODIFY `apps/api/src/domains/viewers/services/viewers.service.ts`

### Step 8: Viewers controller + DTO
- MODIFY `apps/api/src/domains/viewers/controllers/viewers.controller.ts`
- CREATE `apps/api/src/domains/viewers/models/list-viewers.dto.ts`

### Step 9: Tests
- MODIFY `apps/api/src/domains/viewer-events/__tests__/viewer-events.service.spec.ts`
- MODIFY `apps/api/src/domains/viewers/__tests__/viewers.service.spec.ts`

### Step 10: Admin API client
- MODIFY `apps/admin/src/lib/api-client.ts`

### Step 11: Admin hooks (4 files)
- CREATE `apps/admin/src/hooks/use-webinars.ts`
- CREATE `apps/admin/src/hooks/use-funnel-stats.ts`
- CREATE `apps/admin/src/hooks/use-webinar-viewers.ts`
- CREATE `apps/admin/src/hooks/use-viewer-timeline.ts`

### Step 12: Admin components (3 files)
- CREATE `apps/admin/src/components/webinars/funnel-steps.tsx`
- CREATE `apps/admin/src/components/webinars/email-stats.tsx`
- CREATE `apps/admin/src/components/webinars/viewer-list.tsx`

### Step 13: Admin pages (3 files)
- CREATE `apps/admin/src/app/webinars/page.tsx`
- CREATE `apps/admin/src/app/webinars/[id]/page.tsx`
- CREATE `apps/admin/src/app/webinars/[id]/viewers/[viewerId]/page.tsx`

### Step 14: Admin sidebar
- MODIFY `apps/admin/src/components/sidebar.tsx`

### Step 15: Build + test verification

## Progress

- [x] Step 1: Shared types & schemas
- [x] Step 2: ViewerEvents repository — getFunnelEventCounts
- [x] Step 3: ViewerEvents service — getFunnelStats
- [x] Step 4: Webinars service — getFunnelStats delegate
- [x] Step 5: Webinars controller + DTO + routes
- [x] Step 6: Viewers repository — findManyByWebinar
- [x] Step 7: Viewers service — findManyByWebinar
- [x] Step 8: Viewers controller + DTO
- [x] Step 9: Tests
- [x] Step 10: Admin API client
- [x] Step 11: Admin hooks
- [x] Step 12: Admin components
- [x] Step 13: Admin pages
- [x] Step 14: Admin sidebar
- [x] Step 15: Build + test — 147/147 passing
