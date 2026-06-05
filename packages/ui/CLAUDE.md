# UI Package

## Overview
Shared React UI component library at `packages/ui/`. Shadcn-inspired with CVA + Tailwind CSS.

## Rules

See root `CLAUDE.md` for global rules. Additional UI package rules:

1. **Follow existing patterns** — New components must use CVA for variants and `cn()` for class merging. Reference existing components in `src/components/`.
2. **Export everything** — Every new component must be re-exported from `src/index.ts`.
3. **No bundling** — This package is consumed via `transpilePackages`. Do not add build steps or bundler config.
4. **No app-specific logic** — Components must be generic. No imports from app packages. Only deps: React, Tailwind utilities, CVA, clsx/tailwind-merge.
5. **forwardRef** — Components that wrap HTML elements must use `React.forwardRef` and forward the ref to the underlying element.
6. **HTML attribute extension** — Component props interfaces must extend relevant HTML attributes (e.g., `interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>`).
7. **Variant typing** — Use CVA's `VariantProps<typeof componentVariants>` to type variant props. Do not manually duplicate variant types.

## Components
- **Button** — Variants: default, destructive, outline, secondary, ghost, link. Sizes: default, sm, lg, icon.
- **Input** — Styled input with ring focus state
- **Card** — Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter
- **Badge** — Variants: default, secondary, destructive, outline, success, warning
- **Avatar** — Avatar, AvatarImage, AvatarFallback
- **Modal** — Context-based modal with Trigger, Content, Header, Footer, Title, Description
- **DataTable** — Generic typed table with column definitions and row click
- **Toast** — Notification toast with variants and close button

## Usage
```tsx
import { Button, Card, Badge } from '@mindvalley-ai-advanced/ui';
import { cn } from '@mindvalley-ai-advanced/ui';
```

## Adding Components
1. Create component in `src/components/`
2. Export from `src/index.ts`
3. Use `cn()` from `src/lib/utils.ts` for class merging
4. Use CVA for variant-based styling

## Tailwind v4 — CSS-First Config
- **No `tailwind.config.ts`** — All theme configuration lives in `src/globals.css` using `@theme inline` and CSS custom properties. Do not create a JS/TS config file.
- **`@import "tailwindcss"`** replaces the old `@tailwind base/components/utilities` directives.
- **Design tokens** are mapped from CSS vars to Tailwind tokens via `@theme inline { --color-*: var(--*); --radius-*: ...; }`.
- **Renamed utilities (v4)**: `shadow-sm` → `shadow-xs`, `outline-none` → `outline-hidden`.

## NOT bundled
This package is NOT pre-built. Next.js apps use `transpilePackages` to compile it.
