---
title: 'Blink Webinars'
slug: blink-webinars
scope: product
status: discovery
parent: null
children:
  - blink-webinars/core-funnel.md
  - blink-webinars/admin-dashboard.md
  - blink-webinars/live-webinar-experience.md
created: 2026-06-08
updated: 2026-06-09
resolution: 6/8
imported-from: "/Users/work/Downloads/bwebinars.md"
---

# Blink Webinars

## Problem

Mindvalley's masterclass funnel runs on tools that treat every person as a stranger — every time. Four specific failures compound this:

1. **One funnel for everyone** — a first-time visitor and a ten-year member walk the same path. Nothing the platform knows about them changes what they see next.
2. **Email that doesn't arrive** — show-up rates live and die on deliverability. Reminders and offers land in spam or never send. The leak is silent and large.
3. **No real video signal** — there's no visibility into where attention holds and where it drops. Without a per-second attention curve, the masterclass is a black box.
4. **No memory across the journey** — the quiz forgets what the masterclass learned. The sales page forgets both. Every step starts from zero.

60% of Mindvalley's ad impressions are already seen by returning users (50,000+ in the ecosystem). The data to personalize exists — the infrastructure to use it doesn't.

Current funnel conversion rate: ~2–3% landing page → purchase (to be validated with Shaf).

## Vision

Blink Webinars is a standalone B2B webinar platform where every stage of the funnel — landing page, pre-webinar quiz, the webinar itself, and the sales page — is dynamically personalized to each viewer using TrueMemory. When a user arrives, they're greeted by name with context from past interactions. When they take a pre-webinar quiz, their answers are classified into memory nodes (health metrics, goals, learning gaps) and used immediately to explain *why this specific webinar is for them*. When they watch, the AI surfaces contextual questions. When they reach the sales page, it reflects back what they said.

The platform is multi-tenant: any company (Ziva Meditation, Emily Fletcher, external coaches) can run their webinars under their own brand as an Organization, with their own themes, landing pages, stories, and skills. The underlying memory graph and the personalization engine are shared infrastructure.

> **Imported note:** Shaf estimates ~1 month full build. Described potential as "$1.5B revenue because webinars are still working." Existing weather map application architecture can be repurposed.

## Users

Blink Webinars is multi-tenant. Each tenant is called an **Organization** (Org) — e.g., "Mindvalley", "Ziva Meditation", "Emily Fletcher." Every user belongs to exactly one Organization. Roles exist at two levels: platform-wide and per-Organization.

### Platform level

**`SUPER_ADMIN`** — Blink/Mindvalley platform team. Creates and manages Organizations, controls platform-wide settings and access. Sees across all Orgs. There is typically one Org per B2B client.

### Organization level (scoped per-Org)

**Super Admin** — Full control within their Organization: billing, branding, email sequences, all webinars, and team management. Typically the B2B client owner (e.g., Ziva's founder or ops lead).

**Admin** — Manages webinars and platform configuration within the Org. Can create webinars, configure funnels, view analytics, and manage users. Cannot access billing or Org-level settings.

**User (Registered)** — An authenticated viewer with an account. Has engaged with at least one webinar. The primary upsell target for BlinkLearn content. Gets full personalization when TrueMemory is active (Phase 3+).

**Guest** — A visitor who has entered the funnel (started the quiz or submitted their email) but has not created an account. Tracked by session and email. All behavior is captured and attributed. Converts to User (Registered) on sign-up, at which point their session history merges into the authenticated profile.

### Anti-users (explicitly out of scope)

- Live-stream hosts — real-time broadcasting not supported in v1
- Individual solo creators without an Organization structure
- Anyone expecting a ticketed or paid-access webinar model — all webinars are free to watch

### Business model note

Webinars are free. The conversion event (`purchase`) is a Guest or User buying a BlinkLearn course upsold on the post-webinar sales page. Checkout lives in BlinkLearn — Phase 1 bridges via UTM redirect (see Open Questions).

## Core Capabilities

**1. Memory-Powered Pre-Webinar Quiz**
User arrives at landing page → enters email → takes a short quiz (built via Flow). Quiz responses are classified by an LLM into memory node types: health metrics (e.g., weight = 69kg), goals (e.g., gain 3kg muscle), learning gaps (e.g., doesn't understand cyclical keto), behavioral markers (e.g., 7.5 hrs sleep, Oura score ~80). These memories are held in a pre-auth staging area until the user authenticates.

**2. Personalized "Why Watch" Page**
After the quiz, instead of going straight to the webinar, the user sees a personalized bridge page: "Samus, based on what you told me — you're looking to gain muscle but aren't sure about peptide timing — here's exactly why this masterclass matters for you." The three specific takeaways shown are derived from their memory profile.

**3. In-Webinar Contextual Engagement**
As the user watches, the AI surfaces contextual yes/no questions tied to webinar content and the viewer's profile: "Eric just mentioned tribal walking habits — can you relate to feeling better after a long walk?" Answers feed back into the memory graph.

**4. Post-Webinar Memory Summary**
After the webinar ends, the platform shows the user a summary: "Here's what I learned about you. You have these learning gaps. Here's how what you just watched addresses them." Optionally generates a free personalized guide ("7-step best practice guide for you") to drive re-engagement.

**5. Dynamic Sales Page**
The sales page is rendered from the user's memory profile. It doesn't show generic testimonials — it shows stories matched to the user's specific situation. Copy is generated or selected to reflect the user's stated goals and language back at them.

**6. Stories Engine**
A library of testimonials (video/text) tagged with attributes (goal, gender, location, context). When displaying social proof, the engine matches stories to the viewer's memory profile: if you said you're a female coach in Calabasas trying to lose weight, you see women in similar situations, not generic weight-loss stories. Stories are per-network (Ziva has their own, Emily has hers) but the engine is shared.

**7. Network / Multi-Tenant Architecture**
A "network" is a company or brand on the platform. Networks have: their own landing page themes (swappable via agent command), their own email sequences, their own stories library, their own skills. Networks can have sub-brands. A viewer's webinar journey stays within the network's brand. Networks are the B2B unit — Blink Webinars sells to networks, not to individuals.

**8. Pre-Auth Memory Pipeline**
User submits email on landing page → quiz data is collected and stored in a staging namespace tied to the email. These memories do NOT enter the main TrueMemory graph. If the user later authenticates (via Blink Life or a network login), staged memories are merged into their authenticated memory profile. If they never authenticate, staged data is retained for personalization within that session/funnel but isolated from any other user's graph.

[UNRESOLVED] What is the retention policy for unauthenticated staged memories? Days? Session-only? What happens if the same email is used by two different people (shared family email edge case)?

## Boundaries

**In scope (v1):**
- Pre-recorded (async) webinars only — not live streaming
- Networks = companies with at least one webinar; no individual solo creator tier in v1
- Memory personalization powered by TrueMemory + Skills (backend already exists)
- Landing pages, quiz, webinar player, sales page, email sequences as the funnel stages
- Exit interview pop-up (custom per webinar, triggered on abandonment)
- Stories engine (matches stored testimonials to user profile — does NOT generate synthetic testimonials)

**Video player:** Native player built inside Blink (not embedded YouTube/Vimeo). Will use open-source libraries (e.g. Video.js, Plyr, HLS.js — TBD) rather than building from scratch. Native player is required for per-second attention tracking (`progress_per_second`, `drop_off`, `rewatch`).

**Out of scope (v1):**
- Live/real-time webinars
- Dynamic webinar content (AI-customizing the actual video) — identified as "way further down"
- Self-hosted infrastructure for network owners
- Mobile app

[UNRESOLVED] Is the quiz builder (Flow) in scope for Blink Webinars to own, or is Flow a separate dependency? Who maintains the quiz templates?

## Success Criteria

**Primary metric:** Landing page → purchase conversion rate.
- Baseline: ~2–3% (current generic webinar funnel)
- Target: ~5% (2× baseline) within 90 days of launch

[UNRESOLVED] Target to be validated with Shaf — placeholder based on industry benchmarks for personalized vs generic funnels. Secondary metrics (webinar completion rate, post-webinar guide clicks, network onboarding time) not yet defined.

## Open Questions

1. ~~**Checkout bridge**~~ — RESOLVED: Phase 1 CTA redirects to BlinkLearn with UTM params. `cta_click` tracked in BlinkWebinars. `purchase` attribution deferred — BlinkLearn has no outbound webhook infrastructure. Full end-to-end attribution is a future-phase item.

2. **Package namespace divergence**: BlinkLearn uses `@blinklearn/*` packages; BlinkLife and BlinkWebinars use `@mindvalley-ai-advanced/*`. The three products share no code today. Needs a decision on shared infrastructure strategy before the suite is unified (Phase 3+).

3. **Auth boundary**: If a user enters someone else's email on the landing page, their quiz answers go to that email's staged memory. Is email-as-identifier sufficient, or do we need OTP verification before staging? The group agreed memories don't enter the main graph until auth, but the staging step itself may need protection.

4. **Public endpoint guardrails**: The quiz talks to an LLM on a public unauthenticated endpoint. What rate limiting, prompt injection protection, and abuse prevention is needed?

5. **Stories data**: Shaf mentioned 15,000+ stories with potential architectural issues (data "disappeared" twice). What is the current state — Airtable? Scraped? Who owns cleaning and migrating it?

6. **Flow dependency**: The quiz is described as "instantly built using Flow." Is Flow an existing Envisioning tool? Is it in scope or a hard external dependency?

7. **Network onboarding UX**: Is there an admin UI for network owners in v1, or is the agent the only interface for configuring pages/themes?

8. **Choate integration**: Referenced as very fast. What specifically does Choate handle in this stack?

## Epics

Build order confirmed by Shaf. Rafay's marketing proposal maps this to 3 phases (see note below).

1. **Core Funnel & Tracking Spine** ← Phase 1 / build first (`blink-webinars/core-funnel.md`)
   Native player, quiz, landing page, watch-now-or-later scheduling, two adaptive sales page variants (by watch depth), email sequences (confirmation, show-up, replay nudge, sales), full event tracking spine, admin funnel view.

2. **Live Webinar Experience** ← Phase 2 (`blink-webinars/live-webinar-experience.md`)
   In-webinar contextual engagement (time-based, yes/no, sidebar), post-webinar memory summary page, personalized guide CTA → sales page. Targets existing authenticated TrueMemory users.

3. **Memory-Powered Onboarding Funnel**
   Pre-webinar quiz, LLM memory classification, personalized bridge page ("why watch"), pre-auth staging pipeline. Unlocks cold visitor personalization.

4. **Dynamic Sales & Conversion** ← Phase 3
   Full memory-personalized sales pages, stories engine matching + display. Builds on Phase 1 adaptive variants by layering TrueMemory on top.

5. **Network & Multi-Tenant Platform** ← Phase 3
   Network CRUD, themes, sub-brands, B2B onboarding via agent, per-network skills/stories (Mindvalley → Ziva → future teachers).

> **Rafay's 3-phase framing (from index.html proposal):**
> - Phase 1 (now): Basic funnel fully tracked — quiz, landing, scheduling, native player, two sales page variants, event spine
> - Phase 2 (next): Adaptive/AI layer — in-webinar prompts, learning gap surfacing, auto-CRO
> - Phase 3 (long game): Full TrueMemory integration, AI skills, partner network
>
> **Note:** Rafay's Phase 1 = our epics 2+3+5 (funnel + tracking). Rafay's Phase 2 = our epic 1 (live webinar AI). This is a sequencing conflict — see Open Questions.

## Event Tracking Taxonomy

All events must be captured from day one (per Rafay's proposal — "measurement spine under every step"):

| Stage | Events |
|-------|--------|
| Quiz | `quiz_start`, `answer_selected`, `segment_assigned`, `quiz_complete` |
| Registration | `page_view`, `form_focus`, `register`, `source_attributed` |
| Scheduling | `watch_choice`, `scheduled_at`, `reminder_sent`, `showed_up` |
| Watch | `play`, `pause`, `progress_per_second`, `rewatch`, `drop_off`, `complete` |
| Offer | `variant_served`, `offer_view`, `cta_click`, `checkout_start` |
| Purchase | `purchase`, `revenue` |
