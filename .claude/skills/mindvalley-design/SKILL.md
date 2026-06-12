---
name: mindvalley-design
description: Create BlinkLife-branded pages and UI using the official design system. Use this skill when building landing pages, web components, or any UI that should follow BlinkLife's brand guidelines.
---

# BlinkLife Design System

Create brand-aligned pages and UI components using the BlinkLife design system.

## Critical Requirements

**ALWAYS start by reading these files for context:**

1. `packages/ui/src/globals.css` — Design system entry point (imports all tokens)
2. `packages/ui/src/design-system.md` — Token reference and usage rules
3. `packages/ui/CLAUDE.md` — Component patterns, icons, and Tailwind v4 rules

**NEVER:**

- Use raw Tailwind palette colors (`blue-500`, `gray-200`, etc.) or hardcoded hex values
- Use raw Tailwind text-size or font-weight utilities (`text-sm`, `text-lg`, `font-semibold`) — use BlinkLife typography utilities instead
- Use icon libraries other than `@untitledui-pro/icons` (unless the icon doesn't exist there)
- Use `dark:` prefixes in components — dark mode is handled at the token level

## Workflow

1. **Read context files** — Always read `globals.css`, `design-system.md`, and `packages/ui/CLAUDE.md` before writing any UI code
2. **Receive request** — Identify page type and requirements
3. **Use T2 semantic tokens** — Reference `bl-theme.css` tokens (`bg-base`, `text-content-primary`, `border-stroke-light`, etc.)
4. **Use BlinkLife typography utilities** — `text-title-bold-*`, `text-body-*`, `text-button-*`, `text-overline`, etc.
5. **Use UntitledUI Pro icons** — Import from `@untitledui-pro/icons/line`
6. **Review output** for design system compliance
