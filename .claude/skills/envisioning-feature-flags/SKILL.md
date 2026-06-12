---
name: envisioning-feature-flags
description: Generate and manage PostHog feature flags correctly for Envisioning products — Vibrantly, Finerminds, Blinklife, and Blinklearn. Trigger this skill whenever a Squad Leader asks Claude to create a feature flag, add a flag to their product, implement a flag check, roll out a feature gradually, or write any posthog.isFeatureEnabled() or posthog.getFeatureFlag() code. Also trigger when the Squad Leader mentions controlled rollout, percentage rollout, kill switch, or wanting to release a feature to a subset of users. This skill ensures every flag follows the Envisioning naming convention, always has a safe fallback path, and is correctly integrated so PostHog UI changes take effect without redeployment.
---

# Envisioning Feature Flag Standards

Feature flags in Envisioning allow Squad Leaders to release new features to a percentage of users and roll back instantly without redeploying code. All flags use PostHog Cloud EU — the same organisation as product analytics. Apply these standards to every feature flag Claude generates for any Envisioning product.

## Flag Naming Convention

All feature flag keys follow this pattern — always lowercase, always hyphenated, never underscores:

```
ff-[squad]-[feature-description]-[yyyymm]
```

| Part                    | Rule                                                       | Example                                              |
| ----------------------- | ---------------------------------------------------------- | ---------------------------------------------------- |
| `ff-`                   | Always prefix with ff to distinguish from experiment flags | `ff-`                                                |
| `[squad]`               | Lowercase product name                                     | `vibrantly`, `finerminds`, `blinklife`, `blinklearn` |
| `[feature-description]` | Hyphenated, descriptive, no abbreviations                  | `new-dashboard`, `lesson-preview`, `onboarding-v2`   |
| `[yyyymm]`              | Year and month the flag was created                        | `202507`                                             |

**Examples:**

- `ff-vibrantly-new-experience-player-202507`
- `ff-blinklearn-course-recommendations-202508`
- `ff-finerminds-article-bookmarks-202506`

The flag key is permanent — once created in PostHog it cannot be renamed. Choose a descriptive name that will still make sense six months later. If the Squad Leader suggests a vague name like `ff-test` or `ff-new-feature`, ask them to be more specific before proceeding.

## Experiment Flag Naming

Flags created specifically for A/B experiments use `exp-` instead of `ff-`:

```
exp-[squad]-[what-is-being-tested]-[yyyymm]
```

Example: `exp-blinklife-onboarding-cta-colour-202507`

## Integration Pattern — Feature Flag Check

Always generate flag checks that fail gracefully. If PostHog fails to evaluate the flag for any reason — network error, SDK not loaded, evaluation timeout — the user must see the current default experience, never an error or a broken page.

```javascript
// ✅ Correct pattern — safe fallback always
const flagEnabled = posthog.isFeatureEnabled('ff-vibrantly-new-experience-player-202507');

if (flagEnabled) {
  // Show new feature
  renderNewExperiencePlayer();
} else {
  // Default — show current experience (covers both disabled AND evaluation failure)
  renderCurrentExperiencePlayer();
}
```

For variant-based flags (A/B experiments with multiple variants):

```javascript
// ✅ Correct pattern — handles all variants plus null fallback
const variant = posthog.getFeatureFlag('exp-blinklearn-course-recommendations-202507');

if (variant === 'test') {
  renderNewRecommendations();
} else {
  // Covers 'control', null, undefined, and any evaluation failure
  renderCurrentRecommendations();
}
```

**Never** generate a flag check that assumes the flag will always evaluate. Always include the else branch.

## Re-evaluate on Page Load

Generate flag checks so they run on every page load, not cached in a variable on first load. This is what allows the Squad Leader to change rollout percentage in the PostHog UI and have it take effect immediately without a redeployment:

```javascript
// ✅ Correct — evaluates fresh on component mount / page load
function MyComponent() {
  const isEnabled = posthog.isFeatureEnabled('ff-vibrantly-new-dashboard-202507');
  return isEnabled ? <NewDashboard /> : <CurrentDashboard />;
}

// ❌ Avoid — cached at module load, does not respond to PostHog UI changes
const FLAG_ENABLED = posthog.isFeatureEnabled('ff-vibrantly-new-dashboard-202507');
```

## Testing a Flag Before Widening Rollout

Remind the Squad Leader of this step whenever generating new flag integration code. They should test with themselves before any real user sees the flag:

1. Go to PostHog → Feature Flags → find the flag
2. Under Release conditions → Optional overrides → add their email address as "enabled"
3. Verify the new feature works as expected
4. Remove the personal override before increasing rollout percentage

## Rollout Guidance

When a Squad Leader asks how to roll out a flag, suggest this progression:

- Start at 0% — test via personal override first
- Move to 5–10% once personally verified
- Monitor for 48 hours before widening
- Increase in steps: 10% → 25% → 50% → 100%
- If any error rate increase is observed at any stage — drop back to 0% immediately

All rollout percentage changes happen in the PostHog UI — no code changes needed.

## Flag Retirement Reminder

When generating flag integration code, add a comment reminding the Squad Leader to remove the flag after full rollout:

```javascript
// TODO: Remove this flag check when ff-vibrantly-new-experience-player-202507 reaches 100%
// and has been stable for 3+ months. Archive the flag in PostHog at the same time.
const flagEnabled = posthog.isFeatureEnabled('ff-vibrantly-new-experience-player-202507');
```

This prevents flag accumulation — flags that sit at 100% for months slow down future development and add unnecessary complexity.

## What Not to Do

- Never name a flag without the `ff-` or `exp-` prefix
- Never name a flag without the squad identifier — `ff-new-feature` is not acceptable
- Never generate a flag check without a safe fallback else branch
- Never use underscores in flag keys — PostHog convention is hyphens
- Never hardcode `true` or `false` in place of a real flag evaluation — if the Squad Leader wants to temporarily enable something, they should use the PostHog UI override, not a code change
- Never suggest caching a flag evaluation result indefinitely — always re-evaluate per session or per page load
