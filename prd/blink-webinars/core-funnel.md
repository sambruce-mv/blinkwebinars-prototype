---
title: 'Core Funnel & Tracking Spine'
slug: core-funnel
scope: epic
status: discovery
parent: blink-webinars.md
children: []
created: 2026-06-09
updated: 2026-06-09
resolution: 7/7
status: resolved
phase: 1
---

# Core Funnel & Tracking Spine

> Part of [Blink Webinars](../blink-webinars.md) · **Phase 1 — build first**

## Purpose

Build the end-to-end webinar funnel on a single set of rails — quiz, landing page, scheduling, native video player, email sequences, and adaptive sales pages — with a measurement event captured at every step. Phase 1 does not require TrueMemory or AI; it establishes the data foundation that Phase 2 (AI layer) and Phase 3 (full memory) are built on. Without this spine, there is no signal to personalise against.

All webinars are free to watch. The conversion goal is a viewer purchasing BlinkLearn learning content upsold on the post-webinar sales page.

## User Stories

**As a guest viewer**, I want to take a short quiz, register with my email, choose when to watch, and have the webinar ready when I show up — so I can access the content without friction.

**As an authenticated viewer (`USER`)**, I want the landing page and sales page to reflect what the platform already knows about me — so the experience feels relevant, not generic.

**As a host (`TeamMemberRole.MEMBER`)**, I want to upload a video, set the title and description, and publish a funnel in minutes — without involving engineering.

**As a network admin (`TeamMemberRole.ADMIN`)**, I want to configure my network's branding, email sequences, and sales page copy — and see a live view of how my funnel is converting at each step.

**As a `SUPER_ADMIN`**, I want to create networks and assign network admins — and see platform-wide funnel health.

## Workflows

### Viewer funnel (6 steps)

```
1. Quiz
   → Viewer lands on quiz page
   → Answers 3–5 questions (multiple choice, single select)
   → Segment assigned by answer combination
   → [quiz_start, answer_selected, segment_assigned, quiz_complete]

2. Registration (landing page)
   → Page headline + promise adapts to assigned segment
   → Viewer enters name + email
   → Source + campaign attributed
   → [page_view, form_focus, register, source_attributed]

3. Scheduling
   → "Watch now" → goes straight to masterclass room
   → "Watch later" → picks a time slot (timezone-aware)
   → Two reminder emails queued for "watch later" viewers
   → [watch_choice, scheduled_at, reminder_sent, showed_up]

4. Masterclass room (native video player)
   → Video pre-loaded but not auto-playing
   → Viewer taps play
   → Attention tracked per second: play, pause, seek, rewatch, drop_off, complete
   → [play, pause, progress_per_second, rewatch, drop_off, complete]

5. Sales page (adaptive, post-webinar)
   → Variant served based on watch depth:
      - Watched ≥80%: "Dropdown" variant (warm, full pitch)
      - Watched <80%: "Special" variant (lower friction, softer offer)
   → Page upsells a BlinkLearn course/program
   → CTA redirects to BlinkLearn with UTM params (source, campaign, variant, viewer_id)
   → `cta_click` logged in BlinkWebinars at click time
   → `purchase` is NOT tracked in Phase 1 — BlinkLearn has no outbound webhook infrastructure
   → Full purchase attribution deferred to a future phase (requires BlinkLearn team to build webhook)
   → [variant_served, offer_view, cta_click]

6. Email sequences (fired from within the platform)
   → Confirmation email (on register)
   → Show-up reminder ×2 (for watch-later viewers, timezone-aware)
   → Replay nudge (behaviour-based: fired if viewer dropped off mid-watch)
   → Sales email (fired post-webinar, ~18h later)
   → [email_sent, delivered, email_open, email_click]
```

### Host funnel setup
```
Host logs in → creates webinar → uploads video to GCS/S3 bucket →
sets title, description, host name → configures quiz questions (3–5, multiple choice) →
sets segment-to-landing-page-angle mapping →
configures sales page copy + CTA →
publishes → funnel goes live at network subdomain
```

### Admin funnel view
```
Network admin views dashboard →
sees per-step conversion rates (quiz → register → showed up → watched → CTA click → purchase) →
sees per-email delivery + open + click rates →
can view individual viewer event timelines
```

## Boundaries

**In scope (Phase 1):**
- Quiz builder (host-configurable, multiple choice, 3–5 questions, segment assignment)
- Landing page with segment-adaptive headline/promise
- Watch now / watch later scheduling with timezone-aware reminders
- Native video player (built using open-source library — Video.js, Plyr, or HLS.js, TBD) — no auto-play, tap to play
- Video upload to cloud bucket (GCS or S3)
- Per-second attention tracking
- Two adaptive sales page variants served by watch depth (≥80% vs <80%)
- Email sequences: confirmation, show-up reminder ×2, replay nudge, sales email
- Full event tracking spine (all events listed in Workflows)
- Admin funnel conversion view
- Role-based access: SUPER_ADMIN, TeamMemberRole.ADMIN, TeamMemberRole.MEMBER, USER, guest

**Out of scope (Phase 1):**
- TrueMemory integration (Phase 2+)
- AI-generated quiz classification (Phase 2+)
- In-webinar contextual questions (Phase 2)
- Post-webinar memory summary (Phase 2)
- Native checkout / payment processing (deferred — Phase 1 CTA bridges to BlinkLearn)
- Network multi-tenancy UI (Phase 3 — Phase 1 is single-network: Mindvalley)
- Stories engine (Phase 3)
- Mobile app

## Dependencies

- **Video storage**: GCS bucket already provisioned (per existing project config). Upload flow needs signed URL generation.
- **Email sending**: Built-in sending with owned deliverability. Infrastructure TBD — assess whether to use existing provider or build new sending layer.
- **BlinkLearn checkout bridge**: Phase 1 CTA redirects to BlinkLearn with UTM params. `purchase` NOT tracked in Phase 1 — BlinkLearn has no purchase processing or outbound webhook infrastructure. Full attribution is a future-phase dependency requiring BlinkLearn team involvement.
- **BlinkLife auth**: Authenticated viewers (`USER`) log in via existing BlinkLife auth. Guest viewers are email-only.
- **Role system**: Reuses BlinkLife's `Role` enum and `TeamMemberRole` — no new system roles needed.
- **Video player library**: Choice of Video.js, Plyr, or HLS.js to be confirmed before build starts.

## Success Criteria

Phase 1 establishes the foundation. `purchase` is not trackable until BlinkLearn builds webhook support — full LP → purchase conversion measurement is a Phase 2+ goal.

**Ship criteria (binary — all must pass):**
- All 6 funnel steps live end-to-end for at least one real Mindvalley masterclass
- Every event in the tracking taxonomy fires with no gaps (verified via event stream in admin view)
- Both adaptive sales page variants served correctly by watch depth (≥80% → dropdown, <80% → special)
- Email delivery rate ≥95% across confirmation, show-up reminders, and sales email
- Admin funnel dashboard shows per-step drop-off in real time

**Baseline metrics (establish in Phase 1, optimise later):**
- Quiz completion rate (quiz_start → quiz_complete)
- Registration rate (quiz_complete → register)
- Show-up rate (scheduled → showed_up)
- Watch completion rate (play → complete, with ≥80% threshold tracked)
- CTA click-through rate (offer_view → cta_click) — this is the closest proxy to conversion in Phase 1

## Features

Eight buildable units in dependency order (earlier items unblock later ones):

**F1 — Event Tracking Spine**
Instrument every event in the taxonomy (`quiz_start` through `cta_click`) from day one. Includes per-viewer event timeline storage and the data model all other features write to. Must exist before any other feature ships — you can't measure what isn't wired.

**F2 — Video Upload Pipeline**
Host UI to upload a video file → server generates a signed URL → file uploaded directly to GCS/S3 → metadata (title, description, host name, duration) stored in DB. Prerequisite for the player and the masterclass room page.

**F3 — Native Video Player**
Integrate open-source player library (Video.js, Plyr, or HLS.js — to be confirmed before build). Tap-to-play (no autoplay). Fires `play`, `pause`, `progress_per_second`, `rewatch`, `drop_off`, `complete` events to F1. Renders video from bucket URL set in F2.

**F4 — Quiz Builder**
Host UI to create 3–5 multiple-choice questions. Each answer option maps to a segment tag. After all questions answered, viewer is assigned a segment based on answer combination. Fires `quiz_start`, `answer_selected`, `segment_assigned`, `quiz_complete`.

**F5 — Landing Page + Segment Rendering**
Registration page where headline and promise copy adapts to the segment assigned in F4. Captures name + email. Attributes source + campaign from URL params. Fires `page_view`, `form_focus`, `register`, `source_attributed`.

**F6 — Watch Now / Watch Later + Scheduling**
Post-registration choice: watch immediately (goes to masterclass room) or pick a time slot. Time slots are timezone-aware. Two reminder emails queued for watch-later viewers. Fires `watch_choice`, `scheduled_at`, `reminder_sent`, `showed_up`.

**F7 — Adaptive Sales Page**
Two variant templates: "Dropdown" (warm, full pitch — served to viewers who watched ≥80%) and "Special" (softer offer — served to viewers who watched <80%). Watch depth read from F3 event data. CTA redirects to BlinkLearn with UTM params (source, campaign, variant, viewer_id). Fires `variant_served`, `offer_view`, `cta_click`.

**F8 — Email Sequence Engine**
Four sequences fired from the platform with owned deliverability:
- Confirmation (on register)
- Show-up reminder ×2 (for watch-later, timezone-aware, keyed to scheduled_at)
- Replay nudge (behaviour-based: fires if viewer has `drop_off` but no `complete`)
- Sales email (~18h post-webinar)
Fires `email_sent`, `delivered`, `email_open`, `email_click`.

**F9 — Admin Funnel Dashboard**
Network admin view showing per-step conversion rates (quiz → register → showed up → watched → CTA click), per-email delivery + open + click rates, and per-viewer event timeline. Read-only in Phase 1.
- Admin funnel dashboard
