---
title: 'BlinkLearn Design System'
slug: blinklearn
source-type: spec
source-url: '/Users/work/Documents/blinklearn/packages/ui/src/styles/web.css'
package: null
integration: spec
status: applied
created: 2026-06-09
updated: 2026-06-10
completed: 2026-06-10
current_step: 5
total_steps: 5
brand: emerald
scope:
  apps: [web, admin, mobile]
  categories: [colors, typography, radius, shadows, components, tabs, cards, forms, modals]
---

# Design Analysis: BlinkLearn

## Source Architecture

BlinkLearn uses a 3-tier token system:
- **Tier 1 (Core)**: Raw palette — grey, navy, teal, sage, lime, violet, gold, sienna, crimson, emerald
- **Tier 2 (Semantic)**: Contextual tokens — background, foreground, content, borders, status, elevation, shadow
- **Tier 3 (Components)**: Component-specific variables

The web entry point (`web.css`) chains all three tiers. BlinkLearn's brand color is **Violet**.

## Extracted Tokens

### Core Colors (Tier 1 primitives)

| Palette     | Key values                                                          |
|-------------|---------------------------------------------------------------------|
| Grey        | grey-50:#fafafa → grey-950:#0a0a0a                                 |
| Violet (brand) | violet-500:#686af0, violet-400:#8688f3, violet-50:#f0f0fd       |
| Navy        | navy-500:#285b89, navy-600:#023e74, navy-50:#f2f5f8               |
| Teal        | teal-600:#265262, teal-500:#4d707e, teal-50:#f2f5f6               |
| Emerald (success) | emerald-500:#009691, emerald-50:#e5f4f4, emerald-800:#003c3a |
| Gold (warning)    | gold-500:#f2c230, gold-50:#fef9ea, gold-800:#614e13           |
| Crimson (error)   | crimson-500:#ff5350, crimson-600:#cc4240, crimson-50:#ffeeed  |
| Lime        | lime-500:#d5f657                                                    |
| Sienna      | sienna-500:#f25c05                                                  |

### Shadcn-Compat Aliases (resolved values)

| Token                | Light                      | Dark                        |
|----------------------|----------------------------|-----------------------------|
| --background         | #ffffff (white)            | #000000 (black)             |
| --foreground         | #000000 (black)            | #ffffff (white)             |
| --card               | #ffffff (white)            | #2c2c2c (grey-800)          |
| --card-foreground    | #000000 (black)            | #ffffff (white)             |
| --primary            | #000000 (black)            | #ffffff (white)             |
| --primary-foreground | #ffffff (white)            | #000000 (black)             |
| --secondary          | #f5f5f5 (grey-100)         | #2c2c2c (grey-800)          |
| --secondary-foreground | #000000                  | #ffffff                     |
| --muted              | #f5f5f5 (grey-100)         | #2c2c2c (grey-800)          |
| --muted-foreground   | #000000a3 (black-64a)      | #ffffffcc (white-80a)       |
| --accent             | #0000000a (black-4a ~1.6%) | #ffffff14 (white-8a ~8%)    |
| --accent-foreground  | #000000                    | #ffffff                     |
| --destructive        | #ff5350 (crimson-500)      | #cc4240 (crimson-600)       |
| --destructive-foreground | #ffffff                | #ffffff                     |
| --border             | #0000001f (black-12a ~12%) | #ffffff29 (white-16a ~16%)  |
| --input              | #0000001f (black-12a ~12%) | #ffffff29 (white-16a ~16%)  |
| --ring               | #000000 (black)            | #ffffff (white)             |

### Radius Scale (Tier 1)

| Token      | BlinkLearn | Our current globals.css           |
|------------|------------|-----------------------------------|
| --radius-xs| 8px        | (none — we calc from --radius)    |
| --radius-sm| 12px       | calc(--radius - 4px) = 4px        |
| --radius-md| 16px       | calc(--radius - 2px) = 6px        |
| --radius-lg| 20px       | var(--radius) = 8px               |
| --radius-xl| 24px       | (none)                            |
| --radius-full | 9999px  | (none)                            |

### Typography

- **Font family**: "Google Sans Flex" (needs loading infrastructure)
- **Type scale**: named utility classes (title-bold-1 through title-bold-11, title-1 through title-11, body/body-small/body-xs etc.)
- **Breakpoints**: tablet ≤1024px, mobile ≤768px

### Shadow Scale (new — not in current globals.css)

| Token           | Value                                                |
|-----------------|------------------------------------------------------|
| --shadow-subtle | 0 4px 12px #0000000a                                 |
| --shadow-moderate | 0 8px 24px #00000014                               |
| --shadow-strong | 0 12px 24px #0000003d                               |
| --shadow-elevate | 0 24px 24px -28px #00000066, 0 12px 12px #0000000a |
| --shadow-modal  | 0 30px 90px #0000003d                               |

### Status Tokens (new — currently hardcoded in badge.tsx/toast.tsx)

| Token              | Light (emerald/gold/crimson) | Dark              |
|--------------------|------------------------------|-------------------|
| --bg-success       | #e5f4f4 (emerald-50)         | #000f0f (emerald-950) |
| --content-success  | #003c3a (emerald-800)        | #cceae9 (emerald-100) |
| --border-success   | #99d5d3 (emerald-200)        | #005a57 (emerald-700) |
| --bg-warning       | #fef9ea (gold-50)            | #181305 (gold-950)    |
| --content-warning  | #614e13 (gold-800)           | #fae7ac (gold-200)    |
| --border-warning   | #fae7ac (gold-200)           | #91741d (gold-700)    |
| --bg-error         | #ffeeed (crimson-50)         | #1a0808 (crimson-950) |
| --content-error    | #331110 (crimson-900)        | #ffbab9 (crimson-200) |
| --border-error     | #ffbab9 (crimson-200)        | #993230 (crimson-700) |

### Brand Tokens (new — for CTA surfaces, brand chrome)

| Token                  | Light                   | Dark                    |
|------------------------|-------------------------|-------------------------|
| --content-brand-primary | #686af0 (violet-500)   | #8688f3 (violet-400)    |
| --bg-brand-faint       | #f0f0fd (violet-50)     | (same)                  |
| --bg-brand-subtle      | #e1e1fc (violet-100)    | #0a0b18 (violet-950)    |
| --border-brand-solid   | #686af0 (violet-500)    | (same)                  |

## Decisions

### Colors

| Token | Decision | Light Value | Dark Value |
|-------|----------|-------------|------------|
| Primary | Teal (BlinkWebinars brand) | `#265262` (teal-600) | `#b2c2c7` (teal-300) |
| Primary foreground | Inverted per contrast | `#ffffff` | `#000000` |
| Ring | Follows primary | teal-600 | teal-300 |
| Brand tokens | Teal (replaces Violet) | teal-600 | teal-300/500 |
| All other semantic tokens | Identical to BlinkLearn | Envision system | Envision system |
| Status tokens | Emerald/Gold/Crimson | Same as BlinkLearn | Same as BlinkLearn |

### Typography

| Property | Decision | Value |
|----------|----------|-------|
| Font family | Google Sans Flex via Google Fonts CDN | `'Google Sans Flex', -apple-system, ...` |
| Type scale utilities | Full Envision set | title-bold-1–11, title-1–11, body-*, timer-text, button-text |

### Radius

| Token | Decision | Value |
|-------|----------|-------|
| --radius-xs | BlinkLearn scale | 8px |
| --radius-sm | BlinkLearn scale | 12px |
| --radius-md | BlinkLearn scale | 16px |
| --radius-lg | BlinkLearn scale | 20px |
| --radius-xl | BlinkLearn scale | 24px |
| --radius-full | BlinkLearn scale | 9999px |

### Mobile

| Token | Decision | Value |
|-------|----------|-------|
| primary | Updated to teal | `#265262` |
| secondary | Updated to grey-100 | `#f5f5f5` |

## Implementation Plan

1. ✅ Replace `packages/ui/src/globals.css` — full BlinkLearn design system with Teal brand
2. ✅ Update `packages/ui/src/components/badge.tsx` — status tokens for success/warning variants
3. ✅ Update `packages/ui/src/components/toast.tsx` — status tokens for success variant
4. ✅ Update `apps/mobile/tailwind.config.js` — primary to teal-600, secondary to grey-100
5. ✅ Build verification — web and admin compile successfully

## Progress

All steps applied. Both `apps/web` and `apps/admin` build successfully.
The `db:generate` failure in `pnpm turbo build` is a pre-existing `@prisma/dev` ESM incompatibility, unrelated to design system changes.
