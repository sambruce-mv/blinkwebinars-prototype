---
title: 'Admin Dashboard'
slug: admin-dashboard
scope: epic
status: discovery
parent: blink-webinars.md
children: []
created: 2026-06-15
updated: 2026-06-15
resolution: 6/7
phase: 1
---

# Admin Dashboard

> Part of [Blink Webinars](../blink-webinars.md) · **Phase 1**

## Purpose

Give Super Admins and Admins a simple operational interface to manage webinars and users within their Organization — create, publish, and edit webinar funnels without engineering, and inspect every viewer's activity across the entire funnel in one place.

## User Stories

**As an Admin**, I want to see all webinars in my Org at a glance so I can manage what's live and what's in draft.

**As an Admin**, I want to create a new webinar by setting a title and uploading a video, so I can get a funnel live without involving engineering.

**As an Admin**, I want to edit or delete an existing webinar so I can keep content current.

**As an Admin**, I want to see a list of all users (registered and guests) so I understand who is in my funnel.

**As an Admin**, I want to click into any user and see their full activity timeline so I can understand their journey and debug issues.

**As a Super Admin**, I have the same capabilities as Admin, scoped across all Organizations I manage.

## Workflows

### Webinar management

```
1. Admin navigates to Webinars in the sidebar
2. Sees list of webinars — each row shows: title, status (Draft / Published), created date, actions (Edit, Delete)
3. Clicks "New Webinar"
   → Enters title
   → Uploads video file
   → Chooses: Save as Draft | Publish | Delete
4. Clicks "Edit" on an existing webinar
   → Same fields (title, video)
   → Same actions (Save, Publish / Unpublish, Delete)
5. Clicks "Delete" → confirmation prompt → webinar removed
```

### User management

```
1. Admin navigates to Users in the sidebar
2. Sees a table of all users in the Org:
   Columns: Email / Name | Role (User / Guest) | Last Active | Webinars Watched
   Controls: search by email, filter by role
3. Clicks into a user → User record view
   Profile header: email, role, registration date, last active
   Activity timeline (reverse chronological):
   — Quiz completed · Segment: "5–10 kg" · 2 days ago
   — Watched 38 / 40 min · 95% complete · Yesterday
   — Email opened · "You stopped at the sleep section" · 3h ago
   — Sales page viewed · Variant 1 (Dropdown) · 45 min ago
   All events from the tracking spine (F1) surface here, across all webinars the user has touched.
```

## Boundaries

**In scope (Phase 1):**
- Sidebar with two items: Webinars, Users
- Webinar list: title, status (Draft / Published), created date, Edit and Delete row actions
- Create / Edit webinar: title field, video upload, Save as Draft / Publish / Unpublish / Delete
- Users list: email, role, last active, webinar count, search by email, filter by role
- User detail: profile header + full activity timeline (all events from F1 tracking spine)
- Role-based access: Admin scoped to their Org; Super Admin sees all Orgs

**Out of scope (Phase 1):**
- Funnel analytics / per-step conversion rates — deferred, maps to F9 in core-funnel, added as a third sidebar item when ready
- AI-generated transcript, title, and quiz questions — Phase 2
- Email sequence management UI
- Org settings, billing, branding configuration
- Role and team management UI
- Webinar duplication

**URL routing — architectural decision:**
Phase 1 uses path-based org routing: `blinkwebinars.com/[org]/webinar-slug` for viewer-facing pages (implemented as a Next.js dynamic `[org]` route segment). The admin dashboard remains a separate service at its own domain (`blinkwebinars-admin.mvstg.com`) with no org slug in the URL — acceptable for single-org MVP.

Subdomain routing (`mindvalley.blinkwebinars.com`) is deferred to a later phase. When it lands, only the Next.js middleware changes (read org from hostname instead of path param) — the rest of the app is unaffected. No infrastructure changes are needed for Phase 1.

## Dependencies

- **F1 — Event Tracking Spine** — user activity timeline reads directly from the event store; F1 must ship before user records are meaningful
- **F2 — Video Upload Pipeline** — video upload in webinar creation reuses the same signed URL → GCS flow defined in core-funnel
- **Auth and role system** — route guards enforce Admin vs Super Admin access; no new role primitives needed beyond what is defined in the product PRD

## Success Criteria

- An Admin can create, publish, and delete a webinar without engineering involvement
- An Admin can find any user by email and see their complete event timeline
- All events fired by F1 appear on the user record within 60 seconds of the event firing
- Webinar list correctly reflects Draft vs Published state in real time

## Features

Two buildable units, in dependency order:

**F10 — Webinar Management**
Sidebar nav item. List view of all webinars in the Org (title, status, created date, Edit / Delete actions). Create and Edit forms: title field + video upload (reuses F2 signed URL flow). Webinar states: Draft, Published. Publish / Unpublish toggle on Edit. Delete with confirmation. Role guard: Admin and Super Admin only.

**F11 — User Management**
Sidebar nav item. Table of all users in the Org: email / name, role (User / Guest), last active, webinar count. Search by email, filter by role. User detail view: profile header (email, role, registration date, last active) + activity timeline listing every event from F1 in reverse chronological order, across all webinars. Role guard: Admin and Super Admin only.

**F12 — Funnel Analytics** *(deferred — added when F9 from core-funnel is ready)*
Third sidebar item. Per-step conversion rates, per-email delivery stats, Org-wide funnel health. Spec lives in core-funnel F9.
