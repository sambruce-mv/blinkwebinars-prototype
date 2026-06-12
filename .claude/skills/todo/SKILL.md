---
name: todo
description: Quick capture for a leader (CEO / PM) to drop an item into a product team's Linear backlog with a priority. Use this skill when the user says "todo", "drop this to <team>", "push to backlog", "ask the team to do X", "for <product> — <X>", or any short directive that should become a Linear issue (NOT code the user wants Claude to build themselves). Defaults the team to the current repo's product (BlinkLife in blinklife-proto, etc.) and auto-applies priority if "urgent" or "high" appears in the invocation. Never writes code, never assigns a project.
allowed-tools: Bash(git rev-parse *), Bash(basename *), Bash(date *), mcp__claude_ai_Linear__list_teams, mcp__claude_ai_Linear__list_issue_statuses, mcp__claude_ai_Linear__save_issue
---

# todo — Drop an item into a team's Linear backlog

The CEO / PM drop-in. Captures a short directive ("fix the credit-pack tooltip", "add export to admin analytics") and files it as a Linear issue in the right product team's **Backlog**, with a Priority. The skill **never writes code** — it just files the request. Triage (`/triage`) decides project assignment later; `/build-status`'s `UP NEXT` surfaces high-priority backlog items so the team sees them immediately.

Be fast. Ask only for what's missing from the invocation.

---

## Step 1 — Detect the default team (from the repo)

Run:

```bash
basename "$(git rev-parse --show-toplevel 2>/dev/null || echo unknown)"
```

Map the repo's basename to a Linear team:

| Repo basename contains | Default team |
| ---------------------- | ------------ |
| `blinklife`             | Blink Life   |
| `blinklearn`            | Blink Learn  |
| `finerminds`            | Finerminds   |
| `vibrantly`             | Vibrantly    |
| `tie`                  | TIE          |
| anything else / not a git repo | none — ask without a default |

This is the **default**, not a lock — the user can override.

## Step 2 — Resolve the team

If the invocation explicitly names a team ("for FinerMinds", "to Vibrantly"), use that and skip the picker.

**Fast path — file with zero prompts** when **all three** are true:

1. The invocation contains an explicit priority (`urgent` / `high` / `medium` / `low`)
2. The repo basename maps cleanly to a team (Step 1's table — `blinklife`, `blinklearn`, etc.)
3. No team is named in the invocation

The repo already signals intent and the explicit priority signals fast-drop mode — don't ask, just file under the repo's default team. (Mention the chosen team in the confirmation line so it's visible.)

Otherwise show the picker with the repo's team pre-selected as `[1]`:

```
Which team should own this?
  [1] Blink Life     ← this repo
  [2] Blink Learn
  [3] Finerminds
  [4] Vibrantly
  [5] TIE
```

Enter accepts `[1]`. Resolve the choice to a real Linear team via `list_teams` (match by name).

## Step 3 — Resolve the priority

Scan the invocation for `urgent` / `high` / `medium` / `low` (case-insensitive). If matched, **auto-apply** and skip the question.

Otherwise ask:

```
Priority?
  [1] Urgent
  [2] High
  [3] Medium
  [4] Low
```

Map to Linear's priority values: Urgent=1, High=2, Medium=3, Low=4. Don't inflate — if the user said "high", file as High; don't promote to Urgent.

## Step 4 — Resolve the title

Strip team-hint and priority keywords from the invocation. What's left is the title. If nothing's left, ask:

> "One-line summary of the item?"

Keep titles terse — this is a directive, not a spec.

## Step 5 — Pick the team's `Backlog` status

Call `list_issue_statuses team=<team>` and pick the status named **`Backlog`**. If a team doesn't have one literally named "Backlog", fall back to any state of `type=backlog` (prefer one named `New Ideas` / `Backlog` over `Define` / `To-dos`).

## Step 6 — File the issue

Call `save_issue` with:

- **team** — from Step 2
- **title** — from Step 4
- **description** — a single line: `> Filed via /todo on <YYYY-MM-DD>` (let Linear set the author via the MCP token)
- **priority** — from Step 3
- **state** — the Backlog status id from Step 5
- **project** — none (triage decides)
- **labels** — none (keep the friction low)

## Step 7 — Confirm

Print one tight line:

```
✓ Filed → <TEAM-NNN>  "<title>"  · <Priority>  · Backlog
  <Linear URL>
```

---

## Rules

1. **One issue per invocation.** Don't batch — speed is the point.
2. **Never write code.** This skill files Linear issues only. If the user wants the work *done themselves*, that's `/sprint start` (or just asking Claude to build).
3. **No project assignment.** Triage / `/prd finalize` decides project. This skill is the queue entry; categorisation is downstream.
4. **Default team = the repo's product.** Never silently route to a different team — if the mapping isn't obvious, ask without a pre-selected default.
5. **Description stays tiny.** A one-liner + the "Filed via /todo" footer. PRDs are `/prd`'s job.
6. **No priority inflation.** If the user said "high", file as High. If they said neither high nor urgent, ask.
7. **High-priority backlog items surface in `/build-status`'s UP NEXT** — the dashboard does the visibility work; this skill doesn't need to email or notify.

## For "any repo" availability

This skill lives in `blinklife-proto/.claude/skills/todo/` so it's version-controlled with the rest of the workflow. To make it invocable from *any* of the Envisioning product repos (not just BlinkLife), copy/symlink it to user-level:

```bash
mkdir -p ~/.claude/skills
ln -s /Users/admin/Documents/DevStuff/blinklife-proto/.claude/skills/todo ~/.claude/skills/todo
```
