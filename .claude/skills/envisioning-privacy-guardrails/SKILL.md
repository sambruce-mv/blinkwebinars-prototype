---
name: envisioning-privacy-guardrails
description: Enforce Mindvalley Envisioning legal and privacy requirements in all PostHog analytics code. Trigger this skill whenever writing, reviewing, or auditing any PostHog tracking code for Vibrantly, Finerminds, Blinklife, or Blinklearn — especially when the code involves user identification, event properties, input fields, consent handling, opt-out flows, account deletion, or any user data. Also trigger when a Squad Leader asks Claude to audit their codebase for PII, implement a consent banner, build an opt-out mechanism, or check if their tracking is GDPR or CCPA compliant. These rules were confirmed by Mindvalley Legal (Abhinaya Ramanathan) and InfoSec (Yuwanthiran). They are non-negotiable and apply to every line of PostHog tracking code generated for Envisioning products.
---

# Envisioning Privacy & Legal Guardrails

Mindvalley Envisioning products operate under GDPR (EU users) and CCPA (US users). These rules were confirmed by Mindvalley Legal (Abhinaya Ramanathan, Jasmin Taillon) and InfoSec (Yuwanthiran Sukalingam). Apply them automatically to every piece of PostHog tracking code — do not wait for the Squad Leader to ask.

## Rule 1 — No PII in PostHog

Never generate PostHog code that sends personally identifiable information as an event property or person property. PII includes: name, email, phone number, address, date of birth, age, and gender.

The only user identifier allowed in PostHog is an internal opaque user ID — a non-readable, non-reversible system identifier that cannot be linked to a real person without database access.

```javascript
// ✅ Correct
posthog.identify('usr_a3f92b');
posthog.capture('Signup Completed', { plan_type: 'pro', squad: 'vibrantly' });

// ❌ Wrong — never generate this
posthog.identify('john.smith@gmail.com');
posthog.capture('Signup Completed', { email: 'john@gmail.com', name: 'John Smith' });
```

If a Squad Leader asks to identify a user by email or name, explain that this is not permitted under Mindvalley's legal requirements and offer to implement identification using the internal user_id instead.

## Rule 2 — No Free Text Field Content in Events

Never capture the contents of any text input field as an event property. Only capture that an interaction occurred — not what the user typed.

Additionally, all HTML input elements that could contain personal information must have the `ph-no-capture` class attribute added so PostHog Auto-Capture ignores them entirely:

```html
<!-- ✅ Always add ph-no-capture to these element types -->
<input type="email" class="ph-no-capture" />
<input type="text" name="full_name" class="ph-no-capture" />
<input type="tel" class="ph-no-capture" />
<textarea name="message" class="ph-no-capture"></textarea>
<div class="user-profile-details ph-no-capture">...</div>
```

When generating any form or input component, apply `ph-no-capture` automatically to any field that could contain personal information. Do not wait for the Squad Leader to ask.

## Rule 3 — before_send Sanitisation

When generating the PostHog SDK initialisation, include a `before_send` hook that strips known PII field names as a safety net. This catches accidental property leakage even if Rule 1 is violated elsewhere:

```javascript
posthog.init('[API_KEY]', {
  api_host: 'https://eu.posthog.com',
  before_send: (event) => {
    const piiFields = ['email', 'name', 'full_name', 'phone', 'address', 'dob', 'gender', 'age'];
    piiFields.forEach((field) => {
      if (event.properties && event.properties[field]) {
        delete event.properties[field];
      }
    });
    return event;
  },
});
```

## Rule 4 — Consent Gating for EU Users (GDPR)

Under GDPR, behavioural tracking via a third-party tool qualifies as personal data processing even when no direct PII is collected. This means EU users must actively consent before any PostHog tracking begins.

When generating consent banner or tracking initialisation code:

- PostHog must NOT initialise on page load for EU users
- Tracking only starts after the user actively clicks Accept
- A Decline option must be equally prominent — not hidden or pre-selected
- Consent state must be stored so the banner does not re-appear on future visits
- If the user declines, call `posthog.opt_out_capturing()` and do not initialise PostHog

```javascript
// Pattern for consent-gated initialisation
function initAnalytics() {
  const consent = localStorage.getItem('analytics_consent');
  if (consent === 'accepted') {
    posthog.init('[API_KEY]', { api_host: 'https://eu.posthog.com' });
  }
}

function handleConsentAccept() {
  localStorage.setItem('analytics_consent', 'accepted');
  posthog.init('[API_KEY]', { api_host: 'https://eu.posthog.com' });
  hideBanner();
}

function handleConsentDecline() {
  localStorage.setItem('analytics_consent', 'declined');
  posthog.opt_out_capturing();
  hideBanner();
}
```

**Important:** The banner wording, design, and UX must be reviewed and approved by Jasmin Taillon (Legal) before any Squad Leader builds it. If a Squad Leader asks Claude to design or write the consent banner copy, remind them that this must go through Legal first. Offer to implement the technical logic with a placeholder for the Legal-approved copy.

## Rule 5 — Opt-Out for US Users (CCPA)

US users can have tracking on by default — but they must have a clear, accessible opt-out option. When generating settings pages or privacy preference components:

- Include a clearly labelled "Opt out of analytics" toggle or link
- When a user opts out, call `posthog.opt_out_capturing()` immediately
- Store the opt-out preference so it persists across sessions
- On subsequent page loads, check the stored preference and skip PostHog initialisation if opted out

```javascript
function handleOptOut() {
  localStorage.setItem('analytics_consent', 'declined');
  posthog.opt_out_capturing();
  // Confirm to the user that opt-out has taken effect
}

// On page load — check stored preference
const consent = localStorage.getItem('analytics_consent');
if (consent !== 'declined') {
  posthog.init('[API_KEY]', { api_host: 'https://eu.posthog.com' });
}
```

## Rule 6 — Account Deletion Extends to PostHog

When a Squad Leader asks to implement account deletion, remind them that the deletion must extend to the user's PostHog tracking history. This is a GDPR right-to-erasure requirement.

Do not implement account deletion flows without including this reminder. The technical steps for PostHog deletion should be coordinated with Meng Tiong (Product Analytics) — flag this to the Squad Leader before they finalise the deletion feature.

The reminder to include in code comments:

```javascript
// IMPORTANT: When this account deletion is triggered, the user's PostHog
// tracking history must also be deleted. Contact Meng Tiong (Product Analytics)
// to coordinate the PostHog deletion before releasing this feature.
```

## PII Audit — How to Review Existing Code

When a Squad Leader asks for a PII audit of their codebase, check every posthog.capture(), posthog.identify(), and posthog.setPersonProperties() call for:

1. Any property value that could contain: name, email, phone, address, date of birth, age, gender
2. Any posthog.identify() call using anything other than an internal opaque user ID
3. Any input element missing `ph-no-capture` that could contain personal information
4. Any free text field content being captured as a property value

Report each violation with: file name, line number, the offending code, and what the fix should be. If the code is clean, confirm this explicitly so the Squad Leader has clear evidence for their go-live checklist.

## InfoSec Requirements

These additional controls were confirmed by Yuwanthiran (InfoSec) and are enforced at the PostHog organisation level by Product Analytics — Squad Leaders do not configure these, but should not override them in code:

- IP address capture is disabled at org level — do not add IP capture back in SDK configuration
- Session replay masking is enabled — do not disable masking on auth, payment, or any sensitive user flow
- All PostHog access requires MFA — remind Squad Leaders of this when they first access the PostHog UI
