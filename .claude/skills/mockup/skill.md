---
name: mockup
description: Build interactive HTML mockups from product design discussions. Use this skill after a product design session to translate decisions into explorable prototypes. Generates self-contained HTML files in mockups/ using BlinkLife design tokens, with interactive states, realistic data, and annotations explaining design rationale.
---

This skill translates product design decisions into high-fidelity, interactive HTML mockups. Use it after `/product-design` sessions, feature discussions, or whenever the user wants to visualize a product concept.

The user provides a product concept, feature design, or references a prior discussion. Generate a self-contained HTML mockup in `mockups/` that can be opened directly in a browser.

## Workflow

1. **Gather context** — Read the product discussion, any referenced PRDs, and existing mockups to understand the design intent.
2. **Identify states** — List every distinct view, interaction state, and edge case the mockup should demonstrate.
3. **Build the mockup** — Generate a single self-contained HTML file with embedded CSS and JS.
4. **Annotate decisions** — Include design rationale as visible annotations or a toggleable overlay.

## Mockup Standards

### File Structure

- Output to `mockups/<descriptive-name>.html`
- Single file, self-contained (inline CSS + JS, no external dependencies except Google Fonts)
- File size target: readable and maintainable (use comments for section breaks)

### Design System — Use BlinkLife Tokens

Always use the official BL design tokens. Copy these into every mockup:

```css
:root {
  /* Azure (Primary) */
  --azure-50: #ebf3fc;
  --azure-100: #c9dffa;
  --azure-200: #93bef5;
  --azure-400: #2e8fef;
  --azure-500: #0074db;
  --azure-600: #005fb3;
  --azure-700: #004a8c;
  --azure-900: #002244;

  /* Grey */
  --grey-50: #fafafa;
  --grey-100: #f5f5f5;
  --grey-200: #e5e5e5;
  --grey-300: #d4d4d4;
  --grey-400: #a3a3a3;
  --grey-500: #737373;
  --grey-600: #525252;
  --grey-700: #404040;
  --grey-800: #262626;
  --grey-900: #171717;
  --grey-950: #0a0a0a;

  /* Seafoam (Growth/Success) */
  --seafoam-50: #edfaf4;
  --seafoam-100: #d5f5e6;
  --seafoam-400: #36c498;
  --seafoam-500: #24a37c;
  --seafoam-600: #1a8a68;

  /* Peony (Insight/Emotion) */
  --peony-50: #fef0f3;
  --peony-400: #ee7089;
  --peony-500: #e8447a;

  /* Aura (AI/Intelligence) */
  --aura-50: #faf7ff;
  --aura-100: #f0eaff;
  --aura-400: #b794f6;
  --aura-500: #9b6ef5;

  /* Solar (Attention/Warning) */
  --solar-50: #fffbea;
  --solar-100: #fff3c4;
  --solar-300: #ffe135;
  --solar-500: #d4a000;
  --solar-600: #b38600;

  /* Scarlet (Urgency) */
  --scarlet-50: #fef2f1;
  --scarlet-500: #d93030;

  /* Oat (Warm backgrounds) */
  --oat-50: #fcfbf9;
  --oat-100: #f7f5f0;

  /* Semantic */
  --bg-base: #ffffff;
  --bg-primary: var(--grey-50);
  --bg-secondary: var(--grey-100);
  --bg-card: #ffffff;
  --text-primary: #000000;
  --text-secondary: rgba(0, 0, 0, 0.8);
  --text-tertiary: rgba(0, 0, 0, 0.64);
  --text-quaternary: rgba(0, 0, 0, 0.48);
  --stroke-light: rgba(0, 0, 0, 0.08);
  --stroke-medium: rgba(0, 0, 0, 0.12);

  /* Elevation */
  --shadow-subtle: 0 1px 3px rgba(0, 0, 0, 0.08), 0 4px 12px rgba(0, 0, 0, 0.06);
  --shadow-medium: 0 2px 4px rgba(0, 0, 0, 0.08), 0 8px 24px rgba(0, 0, 0, 0.12);

  /* Radius */
  --radius-xs: 8px;
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-lg: 20px;
  --radius-xl: 24px;
  --radius-full: 9999px;
}
```

### Typography

- Font: `'Google Sans', -apple-system, BlinkMacSystemFont, sans-serif`
- Load via: `https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&family=Google+Sans+Text:ital,wght@0,400;0,500;1,400&display=swap`
- Code font: `'JetBrains Mono', monospace`
- Body: 14px/1.5, weight 400
- Headings: weight 600, letter-spacing -0.3px
- Small text / labels: 11-12px, weight 500-600
- Section labels: 10px, uppercase, letter-spacing 0.6px, `var(--text-quaternary)`

### Layout Patterns

- App shell: `display: flex; height: 100vh; overflow: hidden`
- Left sidebar: 240px width, `var(--bg-card)` background, `var(--stroke-light)` right border
- Content area: flex: 1, scrollable
- Right panels: 280-320px width, collapsible with smooth transition
- Nav items: 36px height, 8px border-radius, 12px horizontal padding
- Active nav: `var(--azure-50)` background + 3px left accent bar in `var(--azure-500)`
- Cards: `var(--bg-card)` background, `var(--stroke-light)` border, `var(--radius-sm)` radius

### Interactivity Requirements

- **Clickable navigation** — All nav items should switch views or highlight active state
- **Toggleable panels** — Sidebars and panels should open/close with smooth transitions
- **Hover states** — Every interactive element needs a hover state
- **State transitions** — Show different states (empty, loading, populated, error) where relevant
- **Realistic data** — Use Vishen's actual context: Mindvalley, Bali, team members, real-sounding tasks and notes
- **Responsive sidebar** — Collapsible with a toggle button

### Annotations Layer

Include a toggleable annotation overlay (keyboard shortcut: press `A` to toggle) that shows:

- Design rationale for key decisions (why this layout, why this interaction)
- References to product discussion points
- Questions or alternatives worth exploring
- Use numbered callouts with a floating legend

Style annotations as:

```css
.annotation {
  position: absolute;
  width: 24px;
  height: 24px;
  background: var(--scarlet-500);
  color: white;
  border-radius: var(--radius-full);
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(217, 48, 48, 0.3);
}
```

### Content Principles

- Use real-feeling content, not lorem ipsum
- Reference Vishen's actual workflow: Mindvalley, team meetings, board prep, meditation, email from real-sounding people
- Show enough messages/items to feel populated but not overwhelming (5-8 messages, 4-6 workspace items)
- Include edge cases: long text, emoji, multi-line messages, different message types

### What Makes a Great Mockup

1. **Explorable** — The user should spend 2-3 minutes clicking around, discovering states
2. **Opinionated** — Don't show options; show THE design. If there are alternatives, use annotations to note them
3. **Pixel-refined** — Spacing, alignment, color, typography should all feel polished
4. **Self-documenting** — Someone unfamiliar with the discussion should understand the concept from the mockup alone
5. **Conversation-connected** — Annotations should reference the product decisions that led to each design choice

### Anti-patterns

- No placeholder grey boxes — everything should look real
- No "Click here to see Feature X" — features should be discoverable through natural interaction
- No generic content — everything references BlinkLife's actual domain
- No external dependencies beyond Google Fonts — must work offline
- No frameworks (React, Vue) — vanilla HTML/CSS/JS only
- No purple gradients, Inter font, or other generic AI aesthetics

## Example Invocation

After a product design discussion about task management:

```
User: /mockup
```

→ Read the recent discussion, identify the key design decisions, generate `mockups/task-management-v2.html` with all interactive states, realistic data, and annotation overlay.

## Checklist Before Delivering

- [ ] File saved to `mockups/<name>.html`
- [ ] Opens correctly in browser (test mentally: no broken paths, no external deps)
- [ ] Uses BL design tokens consistently
- [ ] All interactive elements have hover states
- [ ] Annotation overlay works (press A to toggle)
- [ ] Realistic content throughout
- [ ] Key product decisions are annotated with rationale
- [ ] Told user to open with: `open mockups/<name>.html`
