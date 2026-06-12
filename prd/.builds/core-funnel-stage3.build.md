---
prd: 'prd/blink-webinars/core-funnel.md'
feature: 'Core Funnel Stage 3 — Native Video Player (F3) + Watch Now / Watch Later Scheduling (F6)'
started: 2026-06-10
status: completed
completed: 2026-06-10
current_step: 10
total_steps: 10
---

# Build Log: Core Funnel Stage 3

## Approved Plan

Stage 3 of the core funnel PRD. Covers F3 (Native Video Player) and F6 (Watch Now / Watch Later + Scheduling).
Video player: native HTML5 `<video>` element (no new production dependencies).

### Step 1: Database Schema
- MODIFY `packages/database/prisma/schema.prisma`
- Adds: `WatchChoice` enum; `watchChoice`, `scheduledAt`, `timezone` fields to `Viewer`
- Run db:migrate + db:generate

### Step 2: Shared Types, Schemas, DTOs
- MODIFY `packages/shared/src/types/webinar.ts` — add `WatchChoice` enum, extend `Viewer`
- MODIFY `packages/shared/src/schemas/webinar.schema.ts` — add `scheduleViewerSchema`, `getStreamUrlSchema`
- MODIFY `packages/shared/src/dto/webinar.dto.ts` — add `ScheduleViewerResponseDto`, `VideoStreamUrlResponseDto`
- MODIFY `packages/shared/src/constants/api-routes.ts` — add `SCHEDULE`, `STREAM_URL`

### Step 3: API — Webinars domain — stream-url endpoint
- MODIFY `routes/webinars.routes.ts` — add `STREAM_URL`
- MODIFY `webinars.module.ts` — import `ViewerEventsModule`
- MODIFY `webinars.service.ts` — inject ViewerEventsService, add `getStreamUrl`
- MODIFY `webinars.controller.ts` — add `GET /:id/stream-url`
- MODIFY `__tests__/webinars.service.spec.ts` — add getStreamUrl tests

### Step 4: API — Viewers domain — schedule endpoint
- MODIFY `routes/viewers.routes.ts` — add `SCHEDULE`
- CREATE `models/schedule-viewer.dto.ts`
- MODIFY `repositories/viewers.repository.ts` — add `updateSchedule`
- MODIFY `services/viewers.service.ts` — add `schedule`
- MODIFY `controllers/viewers.controller.ts` — add `PATCH /:viewerId/schedule`
- MODIFY `__tests__/viewers.service.spec.ts` — add schedule tests
- MODIFY `__tests__/viewers.controller.spec.ts` — add schedule tests

### Step 5: Web — VideoPlayer component
- CREATE `apps/web/src/components/webinars/video-player.tsx`

### Step 6: Web — Watch page
- CREATE `apps/web/src/app/webinars/[id]/watch/page.tsx`
- CREATE `apps/web/src/app/webinars/[id]/watch/loading.tsx`
- CREATE `apps/web/src/app/webinars/[id]/watch/error.tsx`

### Step 7: Web — Schedule page
- CREATE `apps/web/src/app/webinars/[id]/schedule/page.tsx`
- CREATE `apps/web/src/app/webinars/[id]/schedule/loading.tsx`
- CREATE `apps/web/src/app/webinars/[id]/schedule/error.tsx`

### Step 8: Web — Update register redirect
- MODIFY `apps/web/src/app/webinars/[id]/register/page.tsx`

### Step 9: Web — API client + hooks
- MODIFY `apps/web/src/lib/api-client.ts`
- MODIFY `apps/web/src/hooks/use-webinar-quiz.ts`

### Step 10: Verification
- pnpm turbo build
- pnpm turbo test

## Progress

- [x] Step 1: Database schema
- [x] Step 2: Shared types, schemas, DTOs
- [x] Step 3: API webinars stream-url endpoint
- [x] Step 4: API viewers schedule endpoint
- [x] Step 5: Web VideoPlayer component
- [x] Step 6: Web watch page
- [x] Step 7: Web schedule page
- [x] Step 8: Web register redirect
- [x] Step 9: Web API client + hooks
- [x] Step 10: Verification — 25 suites, 142 tests passing (was 25 suites, 131 tests in Stage 2)
