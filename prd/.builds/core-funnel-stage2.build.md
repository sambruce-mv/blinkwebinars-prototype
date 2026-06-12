---
prd: 'prd/blink-webinars/core-funnel.md'
feature: 'Core Funnel Stage 2 — Quiz Builder (F4) + Landing Page + Viewer Registration (F5)'
started: 2026-06-10
status: completed
completed: 2026-06-10
current_step: 8
total_steps: 8
---

# Build Log: Core Funnel Stage 2

## Approved Plan

Stage 2 of the core funnel PRD. Covers F4 (Quiz Builder) and F5 (Landing Page + Segment Rendering).

### Step 1: Database Schema
- MODIFY `packages/database/prisma/schema.prisma`
- Adds: `QuizQuestion`, `QuizOption` models; `segmentAngles Json?` field to `Webinar`
- Run db:migrate + db:generate

### Step 2: Shared Types, Schemas, DTOs
- MODIFY `packages/shared/src/types/webinar.ts` — add QuizQuestion, QuizOption, SegmentAngle interfaces
- MODIFY `packages/shared/src/schemas/webinar.schema.ts` — add quiz/registration schemas
- MODIFY `packages/shared/src/dto/webinar.dto.ts` — add quiz/viewer response DTOs
- MODIFY `packages/shared/src/constants/api-routes.ts` — add WEBINARS, QUIZ, VIEWERS, VIEWER_EVENTS routes

### Step 3: API — quiz domain
- CREATE `apps/api/src/domains/quiz/` (routes, repository, service, controller, module, tests)
- Endpoints: GET quiz, PUT quiz (bulk upsert), POST quiz/submit

### Step 4: API — viewers domain
- CREATE `apps/api/src/domains/viewers/` (routes, repository, service, controller, module, tests)
- Endpoints: POST viewers (register + idempotent)

### Step 5: Extend webinars domain
- ADD PATCH /segment-angles and GET /landing endpoints + service methods
- UPDATE webinars service and controller tests

### Step 6: Web app pages
- MODIFY `apps/web/src/lib/api-client.ts` — add webinars, quiz, viewers, viewerEvents namespaces
- CREATE `apps/web/src/hooks/use-webinar-quiz.ts` — TanStack Query hooks
- CREATE `apps/web/src/app/webinars/[id]/quiz/` — page, loading, error
- CREATE `apps/web/src/app/webinars/[id]/register/` — page, loading, error

### Step 7: Register modules
- MODIFY `apps/api/src/app.module.ts` — add QuizModule + ViewersModule

### Step 8: Verification
- pnpm turbo build + pnpm turbo test

## Progress

- [x] Step 1: Database schema
- [x] Step 2: Shared types, schemas, DTOs
- [x] Step 3: API quiz domain
- [x] Step 4: API viewers domain
- [x] Step 5: Extend webinars domain
- [x] Step 6: Web app pages
- [x] Step 7: Register modules
- [x] Step 8: Verification — 25 suites, 131 tests passing (was 21 suites, 100 tests in Stage 1)
