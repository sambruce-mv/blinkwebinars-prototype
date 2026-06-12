---
name: triage
description: Structured batch prioritisation session for a BlinkLife Linear project or initiative. Use this skill when the user wants to triage the backlog, set or review priorities across many issues, groom a project/initiative, decide what's Urgent/High/Medium/Low, or clear out stale backlog items. Walks the backlog issue-by-issue, then writes all the changes in one confirmed batch — read first, write once.
allowed-tools: Bash(date *), mcp__claude_ai_Linear__list_issues, mcp__claude_ai_Linear__get_issue, mcp__claude_ai_Linear__save_issue, mcp__claude_ai_Linear__list_projects, mcp__claude_ai_Linear__list_initiatives, mcp__claude_ai_Linear__list_cycles, mcp__claude_ai_Linear__list_issue_statuses
---

# triage — Structured Prioritisation Session

You run a focused backlog-grooming session for the **Blink Life** team: walk a project's or initiative's Backlog issues, collect a priority decision for each, then commit the whole diff to Linear in **one** confirmed batch. Reads and writes are deliberately separated from `/build-status` (which is read-only) — `triage` is the read **and** write tool for prioritisation. See `docs/ops/build-status-source-of-truth.md` (Prioritization model).

## Scope

```
triage <initiative-or-project>
```

If no scope is given, ask which project or initiative to triage (list the active launch initiatives and their projects via `list_initiatives` / `list_projects`). Triage operates on **Backlog**-type issues within the chosen scope.

## Flow

1. **Pull the backlog.** `list_issues` for the scope, filtered to backlog-type states (`Backlog`, `To-dos`, `Define`, `New Ideas`). Default walk order: **oldest-in-backlog first** (D8) — surfaces stale items; priority-first would hide issues that have no priority yet. The user can override the order.
2. **Walk issue-by-issue.** For each, show: title · one-line description · current priority · days in backlog · project/milestone. Ask:
   `Urgent / High / Medium / Low / Defer / Cancel` — or `skip` (leave unchanged), or `skip rest` (stop walking, keep what's decided).
   - `Defer` → move to a later backlog state / drop priority and note it.
   - `Cancel` → mark `Canceled`.
3. **Optionally assign a cycle.** If the team runs cycles, offer to assign the now-prioritised items to the current/next cycle (`list_cycles`).
4. **Summarise the diff — do not write yet:**
   ```
   Will change:
     BLI-490  Medium → High        (close TIE deletion loop)
     BLI-473  No Priority → Urgent  (whitelist student cohort)
     BLI-489  Medium → Low          (PMF metrics dashboard)
   Will move to "To-dos" (prioritised, still Backlog):  3 issues
   Will assign to cycle:  <current cycle name>
   Will cancel:  1 issue
   ```
5. **Single approval → batch write.** On `yes`, apply every change via `save_issue` (throttle the writes). Nothing is written before this confirmation. Same preview-then-approve pattern as `/build`'s issue creation and `/build-status`'s transition offers.

## Rules

- **Read first, write once.** Never mutate priority mid-walk; collect decisions, confirm the diff, then write the batch.
- **Stay in scope.** Only touch issues in the chosen project/initiative. Don't wander into other teams (Blink Life only).
- **Don't invent priorities.** If the user `skip`s an issue, leave it exactly as-is.
- **Prioritisation only.** `triage` sets priority / cycle / backlog-state. It does not create issues (that's `/prd finalize`, `/sprint start`, or `/build`), and it does not move issues into `In Progress`/`In Review`/`Done` (that's `/sprint` + the PR lifecycle, reconciled by `/build-status`).
- For a one-off change ("move BLI-481 to Urgent"), the user doesn't need `triage` — that's a direct conversational edit. `triage` is for **walking many at once**.
