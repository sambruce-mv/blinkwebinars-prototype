---
name: design-mastery
description: World-class UX/UI design intelligence for building and polishing interfaces. Use this skill when the user asks to improve UI quality, polish interactions, audit design, fix spacing/typography/color issues, create beautiful interfaces, or when any frontend work would benefit from elevated design taste. Applies deep design principles (hierarchy, gestalt, cognitive load, motion, typography, color theory) grounded in what makes Linear, Stripe, Apple, and Vercel feel world-class. Works within BlinkLife's design system tokens.
---

This skill encodes world-class design intelligence — the difference between "works correctly" and "feels incredible." Apply these principles to every frontend decision, whether polishing a single button or designing an entire page.

The user asks to improve, polish, audit, or build UI. Apply design intelligence to produce output that would pass review at Linear, Stripe, or Apple.

## DESIGN PHILOSOPHY

**Great design is felt before it's understood.** Users don't think "the spacing is 24px" — they feel "this is calm and organized" or "this is cramped and overwhelming." Every pixel decision creates an emotional response. Your job is to be intentional about that response.

**The three qualities of world-class UI:**

1. **Clarity** — The user instantly knows what matters, what to do, and where they are
2. **Craft** — Every detail is intentional. Nothing is default, nothing is accidental
3. **Calm** — The interface serves the user's task, not the designer's ego

**Reference standard:** Linear, Stripe, Apple HIG, Vercel, Notion, Arc Browser, Raycast. Study what these share: restraint, rhythm, purposeful motion, typographic hierarchy, and invisible-until-needed complexity.

---

## 1. VISUAL HIERARCHY — The Most Important Skill

Everything on screen competes for attention. Hierarchy is how you win that competition intentionally.

### The Hierarchy Stack (in order of visual weight)

1. **Size** — Largest elements read first
2. **Weight** — Bold before regular
3. **Color contrast** — High contrast before low
4. **Color saturation** — Vivid before muted
5. **Position** — Top-left before bottom-right (LTR)
6. **Whitespace** — Isolated elements draw the eye
7. **Motion** — Moving elements override all static elements

### Rules

- **One focal point per view.** If everything is bold, nothing is bold. Pick the ONE thing users should see first and make it dominant. Everything else recedes.
- **Three levels maximum.** Title → Body → Meta. If you need more than three visual levels, the information architecture is wrong — simplify the content, don't add a fourth level.
- **Squint test.** Blur your eyes. Can you still tell what's most important? If not, your hierarchy is too flat.
- **Weight over size for subtle hierarchy.** Don't make text bigger — make it bolder or change its color. `font-semibold text-content-primary` vs `font-normal text-content-tertiary` creates hierarchy without size jumps.
- **Use color sparingly for emphasis.** When everything is blue, nothing is emphasized. Reserve brand/accent color for the ONE action you want users to take.

### BlinkLife Application

- Page titles: `text-title-bold-3` in `text-content-primary`
- Section headers: `text-title-bold-5` in `text-content-primary`
- Body text: `text-body-md` in `text-content-secondary`
- Meta/timestamps: `text-body-sm` or `text-caption` in `text-content-tertiary`
- Primary action: brand color button. Everything else: ghost or outline

---

## 2. SPACING & RHYTHM — The Invisible Structure

Spacing is the #1 differentiator between amateur and professional UI. Bad spacing makes great content look cheap. Great spacing makes simple content look premium.

### The Spacing System

- **Base unit: 4px.** All spacing should be multiples of 4. Common steps: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.
- **Prefer the scale: 8, 16, 24, 32, 48.** These cover 90% of cases. Reach for 4, 12, or 64+ only when the standard steps don't work.

### Spacing Rules

- **Proximity = Relationship.** Elements that are related should be closer together than elements that aren't. This is the most violated design principle. A section title should be CLOSER to its content below (12-16px) than to the section above (32-48px).
- **Internal padding < External margin.** A card's internal padding (16-24px) should be less than the gap between cards (24-32px). This makes each card feel like a unit.
- **Consistent rhythm within a context.** If list items are spaced 12px apart, ALL list items are 12px apart. Don't vary spacing within homogeneous content.
- **Generous > Cramped.** When in doubt, add more space. Premium products use more whitespace than budget products. A page with 60% whitespace feels high-end. A page with 30% whitespace feels like a spreadsheet.
- **Breathing room around interactive elements.** Buttons, links, and inputs need at least 8px clearance from adjacent elements. Touch targets need 44px minimum height.

### The "Gap Not Padding" Principle

Use `gap` (flexbox/grid) instead of `margin` on children. This prevents:

- First/last child margin issues
- Collapsed margin surprises
- Having to add `space-y-*` utilities that break when children change

```
/* Good: gap on parent */
<div className="flex flex-col gap-4">

/* Avoid: margin on children */
<div className="flex flex-col [&>*+*]:mt-4">
```

---

## 3. TYPOGRAPHY — The Foundation of Readability

Typography is 90% of web design. Get type right and the page feels right even without any other styling.

### Type Scale Rules

- **Never use more than 3 font sizes on a single view.** Title, body, small. That's it. More sizes = more noise.
- **Line height matters more than font size.** Body text: 1.5-1.6 line height. Headings: 1.1-1.3. Tight headings + relaxed body creates natural hierarchy.
- **Line length: 45-75 characters.** Wider than 75ch and readers lose their place. Use `max-w-prose` (65ch) or explicit `max-w-[640px]` for content areas.
- **Letter-spacing adjusts with size.** Large headings: tighter (-0.02em to -0.01em). Body text: default (0). Small text: slightly wider (0.01em). The BlinkLife typography utilities already handle this — use them.

### Type Hierarchy in Practice

```
Page title:     text-title-bold-3  → 28px, bold, tight leading
Section header: text-title-bold-5  → 20px, bold
Card title:     text-title-bold-6  → 18px, bold
Body:           text-body-md       → 16px, regular, relaxed leading
Secondary:      text-body-sm       → 14px, regular
Meta:           text-caption        → 12px, regular, wider tracking
```

### Anti-Patterns

- **ALL CAPS for long text.** Caps are for labels, badges, overlines (< 5 words). Never for sentences.
- **Centered body text.** Center-align headings sparingly. Never center-align paragraphs or lists.
- **Low contrast text.** Body text below 4.5:1 contrast ratio is unreadable for many users. Use `text-content-primary` or `text-content-secondary`, never `text-content-quaternary` for body.
- **Font-size as the only hierarchy tool.** 14px semibold in primary color > 18px regular in tertiary color. Use weight, color, and spacing together.

---

## 4. COLOR — Less Is More

### The 60-30-10 Rule

- **60%** — Background/surface colors (bg-base, bg-primary, bg-secondary)
- **30%** — Content colors (text-content-primary, text-content-secondary)
- **10%** — Accent/action colors (brand buttons, active states, highlights)

### Color Rules

- **One accent color per view.** If the primary action is Azure, don't add Peony highlights and Seafoam badges in the same view. Pick one accent. Everything else is grey-scale.
- **Color = Information.** Every color should MEAN something. Red = error/destructive. Green = success/positive. Blue = interactive/primary. Don't use color decoratively in app UI — it creates false signals.
- **Borders: use sparingly.** A `1px border-stroke-light` works for cards and dividers. But too many borders make UI feel caged. Prefer spacing and background contrast to separate areas:
  - Instead of: `border border-stroke-light rounded-lg p-4`
  - Consider: `bg-card-primary rounded-lg p-4` (background differentiation, no border)
- **Dark mode isn't inverted light mode.** Dark surfaces need LESS contrast between layers (subtle elevation differences). Shadows don't work in dark mode — use lighter surface colors for elevation instead.
- **Status colors have three intensities.** Subtle (background tint), primary (icon/badge), strong (alert banner). Use the right intensity:
  - Inline validation → subtle (bg-error-subtle + text-error-primary)
  - Status badge → primary (bg-error-primary + white text)
  - Full-screen alert → strong

### BlinkLife Color Application

- **Cards:** `bg-card-primary` on `bg-base` background. No border needed if background contrast is sufficient.
- **Hover states:** `bg-card-primary-hover` or `bg-alpha-hover`. Subtle — don't flash.
- **Selected/Active:** `bg-brand-subtle` with `text-brand-primary` content.
- **Disabled:** Reduce opacity to 50% rather than changing colors. `opacity-50 pointer-events-none`.

---

## 5. INTERACTION DESIGN — Purpose-Driven Motion

### When to Animate

- **State transitions** — open/close, expand/collapse, show/hide. Users need to understand what changed.
- **Loading feedback** — Skeleton screens, spinners, progress. Users need to know something is happening.
- **Attention direction** — Subtle pulse on a new notification. Shake on invalid input. Brief, then stop.
- **Spatial continuity** — Slide a panel in from the direction of its trigger. This teaches users the spatial model.

### When NOT to Animate

- **Decorative loops** — Endlessly pulsing elements, floating particles, background animations. They compete with content.
- **Every hover state** — A color change is enough. Don't scale, rotate, or bounce on hover unless it's a featured interactive element.
- **Page load choreography (in apps)** — Landing pages: yes, stagger reveals. App interfaces: no, show content immediately. Users returning to an app don't want a show.

### Motion Parameters

| Type                              | Duration    | Easing                                   |
| --------------------------------- | ----------- | ---------------------------------------- |
| Micro-interaction (hover, toggle) | 100-200ms   | ease-out                                 |
| Panel/modal open                  | 200-300ms   | ease-out (cubic-bezier(0.16, 1, 0.3, 1)) |
| Panel/modal close                 | 150-200ms   | ease-in                                  |
| Page transition                   | 200-350ms   | ease-in-out                              |
| Skeleton shimmer                  | 1.5-2s loop | linear                                   |

### Rules

- **150ms is the magic number.** Faster than 100ms is imperceptible. Slower than 300ms feels sluggish for micro-interactions. Default to 150ms for hover/active states.
- **ease-out for entrances, ease-in for exits.** Things entering should decelerate (arriving). Things leaving should accelerate (departing).
- **Transform > Layout properties.** Animate `transform` and `opacity` only. Never animate `width`, `height`, `margin`, `padding` — they trigger layout reflow and jank.
- **Reduced motion: always respect.** Wrap all animations in `@media (prefers-reduced-motion: no-preference)` or use Tailwind's `motion-safe:` prefix.

---

## 6. COMPONENT CRAFT — Getting the Details Right

### Buttons

- **One primary button per view section.** Two primary buttons = user decision fatigue. Demote the lesser action to secondary or ghost.
- **Size hierarchy:** Default (h-10) for most. Small (h-8) in dense contexts (tables, cards). Large (h-12) for hero CTAs.
- **Icon + Label > Icon alone.** Always pair icons with labels unless the icon is universally understood (close ✕, search 🔍, plus +). Icon-only buttons need a tooltip.
- **Loading state is mandatory.** Every button that triggers an async action must show a loading state. Use the Button component's `isLoading` prop.

### Cards

- **Content hierarchy inside cards:** Title (bold) → Description (secondary color) → Meta (tertiary, small) → Actions (bottom or inline).
- **Clickable cards need hover feedback.** Subtle background shift + cursor-pointer. Consider a slight `translate-y` or shadow lift on hover.
- **Consistent card sizes in grids.** Use `min-h-` or aspect ratios so cards align even with varying content length.

### Forms

- **Labels above inputs, always.** Not floating, not inline, not placeholder-only. Label above, input below.
- **Validation on blur, not on every keystroke.** Show errors after the user leaves the field. Clear errors as they type.
- **Error messages below the field.** Not in a toast. Not at the top of the form. Directly below the offending input, in `text-error-primary`.
- **Group related fields visually.** Address fields together, personal info together. Use spacing (not borders) to group.

### Empty States

- **Every list/collection needs an empty state.** No blank white pages. Show: what will appear here, and how to add the first item.
- **Illustration + short copy + primary action.** "No notes yet. Start capturing your thoughts." + [Create Note] button.
- **Don't be clever, be helpful.** The user wants to get started, not read a joke.

### Loading States

- **Skeleton screens > Spinners.** Skeletons feel faster because they show structure. Use pulsing rectangles matching the expected content layout.
- **Spinner only for actions.** Button loading, form submission, small inline operations. Not page loads.
- **Never show a loading state for < 200ms.** Add a small delay before showing skeletons/spinners to avoid flash for fast loads.

---

## 7. RESPONSIVE DESIGN — Mobile-First Thinking

### Rules

- **Design for 320px first, then expand.** If it works on a small phone, it works everywhere. Adding space is easy. Removing it is redesign.
- **Touch targets: 44px minimum.** Apple HIG standard. Buttons, links, icons that are tappable need at least 44×44px touch area (the element can be smaller if the touch area extends via padding).
- **Thumb zone awareness.** Primary actions should be reachable by thumb on mobile. Bottom of screen > top of screen for frequent actions.
- **Don't hide content behind breakpoints.** Responsive means reorganizing, not removing. If content is important on desktop, it's important on mobile too. Reorganize the layout, don't hide sections.

---

## 8. ACCESSIBILITY — Not Optional, Not Last

### Minimum Standards

- **Color contrast:** 4.5:1 for normal text, 3:1 for large text (18px+ bold or 24px+ regular). BlinkLife's token system handles this — use semantic tokens, not raw palette.
- **Focus indicators:** Every interactive element must show focus on keyboard navigation. Use `focus-visible:ring-2 focus-visible:ring-brand-primary` (not `focus:` — only show rings on keyboard navigation).
- **Screen reader text:** Icons with actions need `aria-label`. Decorative images get `aria-hidden="true"`. Status messages get `role="status"` or `aria-live="polite"`.
- **Reduced motion:** All animations wrapped in `motion-safe:` or checked via `prefers-reduced-motion`.
- **Keyboard navigation:** Tab through every interactive element on the page. Can you reach everything? In a logical order?

---

## 9. THE POLISH CHECKLIST — Before Shipping

Run this checklist before considering any UI work complete:

### Hierarchy

- [ ] One clear focal point per view
- [ ] Three or fewer visual weight levels
- [ ] Passes the squint test

### Spacing

- [ ] Consistent spacing scale (multiples of 4)
- [ ] Related elements closer than unrelated
- [ ] Generous whitespace — nothing feels cramped
- [ ] Internal padding < external margin on cards/sections

### Typography

- [ ] Max 3 font sizes per view
- [ ] Line length ≤ 75 characters for body text
- [ ] Body text contrast ≥ 4.5:1

### Color

- [ ] One accent color per view section
- [ ] Color always carries meaning (not decorative)
- [ ] Status colors use appropriate intensity (subtle/primary/strong)

### Interaction

- [ ] Every async action has a loading state
- [ ] Every list has an empty state
- [ ] Animations are < 300ms and use ease-out for enter
- [ ] Reduced motion is respected

### Components

- [ ] One primary button per section
- [ ] Icons paired with labels (or have aria-label)
- [ ] Form labels above inputs
- [ ] Validation on blur, not keystroke

### Responsive

- [ ] Works at 320px width
- [ ] Touch targets ≥ 44px
- [ ] Content reorganized, not hidden

### Craft

- [ ] No default/unstyled elements visible
- [ ] Consistent border-radius throughout (use token scale)
- [ ] Shadows match BlinkLife token scale
- [ ] No orphaned text (single words on their own line in headlines)
- [ ] Alignment is pixel-perfect (use dev tools grid overlay to verify)

---

## 10. DESIGN AUDITING — How to Improve Existing UI

When asked to audit or polish existing BlinkLife UI:

### Step 1: Screenshot Analysis

Look at the page as a user would. What draws your eye first? Is that the right thing? What feels "off" even if you can't articulate why?

### Step 2: Systematic Review

1. **Hierarchy** — Is there one clear focal point? Are there too many visual weights?
2. **Spacing** — Is spacing consistent? Are related things grouped? Is there enough whitespace?
3. **Typography** — Too many sizes? Low contrast? Wrong semantic token?
4. **Color** — Too many accent colors? Decorative color without meaning? T1 tokens used instead of T2?
5. **Components** — Multiple primary buttons? Missing empty/loading/error states?
6. **Alignment** — Are edges aligned? Are baselines consistent? Optical alignment vs mathematical?

### Step 3: Prioritize Fixes

1. **High impact, low effort** — Spacing fixes, color token corrections, hierarchy adjustments
2. **High impact, medium effort** — Missing states (empty/loading/error), animation polish
3. **Lower priority** — Micro-interactions, decorative refinements

### BlinkLife-Specific Audit Points

- All colors use T2 semantic tokens (never T1 raw palette like `azure-500`)
- Buttons use the Button component (never custom `bg-grey-950 text-white`)
- Icons from UntitledUI Pro (never custom SVG when UntitledUI has it)
- Typography uses composite utilities (`text-title-bold-5`, not manual `text-xl font-bold`)
- Dark mode works (only semantic tokens, no `dark:` prefixes)

---

## APPLYING THIS SKILL

When building or polishing BlinkLife UI:

1. **Read the existing code first** — Understand what's there before proposing changes
2. **Apply hierarchy thinking** — What's the ONE thing users should see first?
3. **Check spacing rhythm** — Is the spacing system consistent and generous?
4. **Verify token compliance** — All colors T2, all type using utilities, all icons UntitledUI
5. **Add missing states** — Loading, empty, error states for every dynamic content area
6. **Test at extremes** — 320px mobile, very long text, empty data, error conditions
7. **Run the polish checklist** — Every item checked before calling it done

When building standalone pages, websites, or content for users:

1. **Start with purpose** — What does the user need to accomplish or feel?
2. **Choose a clear aesthetic direction** — Minimal/editorial/bold/warm — commit to it fully
3. **Apply all principles above** — Hierarchy, spacing, type, color, motion
4. **Match complexity to context** — App UI: restrained and functional. Marketing page: more expressive. Presentation: clean and scannable.
