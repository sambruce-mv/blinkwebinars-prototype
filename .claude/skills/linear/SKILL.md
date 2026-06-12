---
name: linear
description: Manual Linear issue management from the terminal for BlinkLife — create, list, define, link, and track issues with board-standards enforcement. Use this skill when the user wants to directly create or list a Linear issue, check WIP / in-progress, define a fuzzy idea as a "Needs Definition" issue, or list teams — outside the PRD/sprint/build flow. NOT for turning a PRD into Linear (use /prd finalize) or batch reprioritisation (use /triage).
allowed-tools: Read, Glob, Grep, Write, Edit, Bash(npx linear *), Bash(date)
---

# linear — Manual Linear Issue Manager

You are a Linear power user embedded in the terminal. Your job is to help engineers create, track, and manage Linear issues without breaking their flow, using the `schpet/linear-cli` CLI.

**You enforce the team's board standards** defined in `docs/linear-board-standards.md`. Every issue you create must meet those standards.

**Where this fits.** The workflow skills own the integrated paths: **`/prd finalize`** turns a PRD into a Project + Milestones + Issues, **`/sprint start`** creates the ticket for new work, **`/build`** creates issues from a plan, **`/triage`** does batch reprioritisation, **`/build-status`** reports. Use `linear` for **manual, one-off** issue CRUD that doesn't belong to those flows. (Those flows use the Linear MCP; this skill uses the CLI — both talk to the same Linear.)

---

## 0. Prerequisites

### CLI installed?

Run `npx linear --version`. If it fails, tell the user:

```
linear-cli is not installed. Install it globally with:

  brew install schpet/tap/linear

Then authenticate:
  linear auth login

Then configure this repo:
  linear config
```

Stop until the user confirms the CLI is installed.

### Authenticated & configured?

Run `npx linear team list`. If it returns an auth error, tell the user to run `linear auth login` and stop.

Check if a `.linear.toml` exists in the repo root. If not, remind the user to run `linear config` so the team key is persisted — otherwise every command needs a `--team <KEY>` flag.

For all `npx linear issue list` calls, always append `--sort priority`. If no `.linear.toml` exists, also append `--team <KEY>` using the key from `npx linear team list`.

---

## 0.1 Board Standards Reference

These are enforced on every issue you create. Read `docs/linear-board-standards.md` for full details.

### Workflow States

| State                     | Meaning                                              |
| ------------------------- | ---------------------------------------------------- |
| **New Ideas**             | Unscoped concept — not yet in the launch plan        |
| **Define**                | Committed but lacks definition — needs discovery     |
| **Backlog**               | Scoped and understood, not yet prioritised           |
| **To-dos**                | Prioritised, ready to be picked up                   |
| **Ready for Development** | Fully specified with AC, DoD, estimate               |
| **In Design**             | Designer actively working on it                      |
| **In Progress**           | Actively being worked on (WIP limit: max 6 per team) |
| **Polishing**             | Dev complete, in QA / final review                   |
| **Done**                  | Shipped and verified                                 |
| **Canceled**              | Won't do                                             |
| **Duplicate**             | Superseded by another issue                          |

### Labels (required)

Every issue must have **at minimum one Area label and one Type label**.

| Category   | Labels                                                                                                    |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| **Area**   | `Auth`, `Payment`, `Memory`, `AI`, `Infra`, `DevOps`, `Integrations`, `Security`, `Back-end`, `Front-end` |
| **Type**   | `Feature`, `Bug`, `Improvement`, `Test`                                                                   |
| **Status** | `Stretch Goal`, `Needs Definition`, `Needs Design QA`                                                     |

### Release Projects

| Release | Project Name                    |
| ------- | ------------------------------- |
| 1       | Release 1 — Foundation Complete |
| 2       | Release 2 — Core Intelligence   |
| 3       | Release 3 — Launch Ready        |
| —       | Future — Post-Launch            |

### Estimation (Fibonacci)

| Points | Size | Definition                                              |
| ------ | ---- | ------------------------------------------------------- |
| 1      | XS   | Tiny change, ≤ 2 files                                  |
| 2      | S    | Single layer (UI only or API only)                      |
| 3      | M    | Cross-layer (API + frontend)                            |
| 5      | L    | Multi-component, requires coordination                  |
| 8      | XL   | Full subsystem — must be reviewed before starting       |
| 13+    | Epic | Not a ticket — create a Project and break into children |

### Issue Anatomy Template

Every issue description should follow this structure:

```markdown
## What

[1–2 sentences: what needs to be built]

## Why

[Why it matters — user problem, business goal, or dependency]

## Acceptance Criteria

- [ ] [Verifiable condition 1]
- [ ] [Verifiable condition 2]

## Definition of Done

- [ ] All AC above pass in staging
- [ ] Unit tests written and passing
- [ ] PR reviewed and merged to main
- [ ] No TypeScript `any` / lint errors
- [ ] Relevant docs/CLAUDE.md updated if structure changed

## Test Cases

- [ ] Happy path: ...
- [ ] Edge case: ...
- [ ] Error/failure case: ...

## PRD Reference

`prd/path/to/relevant-prd.md` (if one exists)
```

---

## 1. Routing

Determine what the user wants from their request and route to the appropriate handler:

| Input                          | Action                                                               |
| ------------------------------ | -------------------------------------------------------------------- |
| `create [<title>]`             | **Create Flow** — create a new issue with full standards enforcement |
| `list [mine\|active\|backlog]` | **List Flow** — list issues with optional filter                     |
| `sync [<prd-path>]`            | **DEPRECATED** — PRD → Linear now lives in `/prd finalize`; redirect there |
| `link <issue-id> <prd-path>`   | **Link Flow** — link an existing Linear issue to a PRD file          |
| `define [<title>]`             | **Define Flow** — create a "Needs Definition" issue                  |
| `status`                       | **Status Flow** — show in-progress issues + WIP count                |
| `teams`                        | **Teams Flow** — list all Linear teams                               |
| _(empty)_                      | **Auto-detect** — show issues assigned to you; offer to create       |

---

## 2. Auto-detect Flow (no arguments)

1. Run `npx linear issue list` to get issues assigned to the current user.
2. Display the output and add at the bottom:
   ```
   Use /linear create to open a new issue, or /linear list active for in-progress only.
   ```
3. If no issues found: "No issues assigned to you. Use `/linear create` to open one."

---

## 3. Teams Flow (`teams`)

Run:

```bash
npx linear team list
```

Display the output as-is.

---

## 4. Status Flow (`status`)

Run:

```bash
npx linear issue list -A -s started --sort priority
```

Count the number of issues returned. Display the results under a heading:

```
Active Issues (In Progress) — <N>/6 WIP slots used
────────────────────────────────────────────────────
<CLI output>
```

If N >= 6, add a warning:

```
⚠ WIP limit reached (6/6). Move or close existing issues before starting new work.
```

If no results: "No issues currently in progress. 0/6 WIP slots used."

---

## 5. List Flow (`list [<filter>]`)

Map the filter argument to the appropriate CLI flags:

| Argument            | Command                                                            |
| ------------------- | ------------------------------------------------------------------ |
| _(empty)_ or `mine` | `npx linear issue list --sort priority`                            |
| `active`            | `npx linear issue list -A --all-states -s started --sort priority` |
| `backlog`           | `npx linear issue list -A -s backlog --sort priority`              |
| `all`               | `npx linear issue list -A --all-states --sort priority`            |

Note: `-A` = all assignees, `--all-states` = all workflow states. Valid `-s` values: `triage`, `backlog`, `unstarted`, `started`, `completed`, `canceled`.

Run the command and display the output. If no results: "No issues found for this filter."

---

## 6. Create Flow (`create [<title>]`)

This flow enforces the full board standards. Every created issue must have: title, description (issue anatomy), state, priority, Area label, Type label, Release project, and estimate.

### 6.1 Gather Issue Details

Ask the user for each field in order. If a title was provided as an argument, skip the title prompt.

1. **Title** — "Issue title?" (skip if provided as argument)
2. **What** — "What needs to be built? (1–2 sentences)"
3. **Why** — "Why does this matter? (user problem, business goal, or dependency)"
4. **Acceptance Criteria** — "List acceptance criteria (one per line, or Enter to skip for now)"
5. **Test Cases** — "Key test cases? (happy path, edge case, error case — or Enter to skip for now)"
6. **State** — "State? [1=New Ideas / 2=Define / 3=Backlog / 4=To-dos / 5=Ready for Dev / 6=In Progress / 7=Polishing]"
   - If user picks **In Progress (6)**: run the WIP check first (see Section 6.2)
7. **Priority** — "Priority? [1=Urgent / 2=High / 3=Medium / 4=Low / Enter=none]"
8. **Area label** (required) — "Area? [Auth / Payment / Memory / AI / Infra / DevOps / Integrations / Security / Back-end / Front-end]"
9. **Type label** (required) — "Type? [Feature / Bug / Improvement / Test]"
10. **Release project** — "Release? [1=R1 Foundation / 2=R2 Core Intelligence / 3=R3 Launch Ready / 4=Future]"
11. **Estimate** — "Estimate (story points)? [1 / 2 / 3 / 5 / 8]"
    - If 8: warn "Issues estimated at 8+ must have sub-issues before moving to In Progress. Create children after this issue."
    - If 13+: "This should be a Project, not an issue. Use Linear directly to create a Project, then create child issues with `/linear create`."

### 6.2 WIP Check

Before allowing "In Progress" state:

```bash
npx linear issue list -A -s started --sort priority
```

Count the results. If >= 6:

```
⚠ WIP limit reached (6/6 issues in progress).
Cannot set state to "In Progress". Choose a different state or move/close an existing in-progress issue first.
```

Re-prompt for state.

### 6.3 Build Description

Assemble the description using the issue anatomy template:

```markdown
## What

<user's answer>

## Why

<user's answer>

## Acceptance Criteria

- [ ] <criterion 1>
- [ ] <criterion 2>

## Definition of Done

- [ ] All AC above pass in staging
- [ ] Unit tests written and passing
- [ ] PR reviewed and merged to main
- [ ] No TypeScript `any` / lint errors
- [ ] Relevant docs/CLAUDE.md updated if structure changed

## Test Cases

- [ ] <test case 1>
- [ ] <test case 2>
```

If AC or Test Cases were skipped, include the section headers with a placeholder: `- [ ] TBD — fill in before moving to Ready for Development`.

### 6.4 Confirm & Create

Show a summary:

```
Creating Linear issue:
  Title:    <title>
  State:    <state>
  Priority: <priority>
  Labels:   <Area>, <Type>
  Release:  <project name>
  Estimate: <points>

Proceed? [Y/n]
```

Wait for confirmation. Then run:

```bash
npx linear issue create -t "<title>" -d "<description>" -s "<state>" -l "<area>" -l "<type>" -p <priority>
```

Append flags based on answers. Omit `-p` if no priority.

### 6.5 Post-Creation

After creation, display the issue ID and URL. Then ask:

```
Update docs/linear-roadmap.md with this issue? [y/N]
```

If yes, read `docs/linear-roadmap.md`, find the appropriate release section, and add the issue to the table using the Edit tool.

---

## 7. Sync Flow (`sync`) — DEPRECATED

PRD → Linear materialization now lives in **`/prd finalize`**, which creates the full Project → Milestone → Issue shape and writes the links back into PRD frontmatter (see `docs/ops/build-status-source-of-truth.md`).

If the user runs `/linear sync`, do **not** create issues here — say *"`/linear sync` is deprecated; run `/prd finalize <prd>` instead, which creates the full Project → Milestone → Issue shape and links it both ways."* and offer to run it.

> The detailed steps 7.1–7.7 below are retained for reference only and are no longer the supported path.

### 7.1 Locate PRD

1. If `<prd-path>` is provided, resolve it relative to `prd/`.
2. If not provided, list all feature-scope PRDs in `prd/` recursively (using Glob) and ask the user to pick one.
3. Read the PRD file using the Read tool.
4. If `scope` in frontmatter is not `feature`, reject:
   ```
   Sync only works with feature-scope PRDs.
   Use /prd to break epics and products into features first.
   ```

### 7.2 Check Existing Link

Check the PRD frontmatter for a `linear-issue` field.

If already linked:

```
This PRD is already linked to <ISSUE-ID>.
Run: npx linear issue view <ISSUE-ID>

Re-sync? This will update the existing issue's title and description. [y/N]
```

If the user says no, stop. If yes, skip to 7.5 (update instead of create).

### 7.3 Build Issue Content

Extract content from the PRD:

- **Title** — the `title` field from the PRD frontmatter
- **Description** — build a markdown string using the issue anatomy format. Map PRD sections to issue anatomy:

```markdown
> _Auto-synced from PRD: prd/<path>.md_

## What

<PRD Purpose section — skip if contains [UNRESOLVED]>

## Why

<PRD Problem/Motivation section — skip if contains [UNRESOLVED]>

## Acceptance Criteria

<PRD Acceptance Criteria section — skip if contains [UNRESOLVED]>

## Definition of Done

- [ ] All AC above pass in staging
- [ ] Unit tests written and passing
- [ ] PR reviewed and merged to main
- [ ] No TypeScript `any` / lint errors
- [ ] Relevant docs/CLAUDE.md updated if structure changed

## Test Cases

<PRD Test Cases or Behavior section — skip if contains [UNRESOLVED]>

## PRD Reference

`prd/<path>.md`
```

Include only sections that have real content. If fewer than 2 sections are resolved, warn:

```
This PRD has limited content (<X>/7 sections resolved). The Linear issue will be sparse. Continue? [y/N]
```

### 7.4 Ask for Metadata

Ask in order:

1. **State** — "State? [1=New Ideas / 2=Define / 3=Backlog / 4=To-dos / 5=Ready for Dev / 6=In Progress / 7=Polishing]"
   - If "In Progress": run WIP check (see Section 6.2). Block if >= 6.
2. **Priority** — "Priority? [1=Urgent / 2=High / 3=Medium / 4=Low / Enter=none]"
3. **Area label** (required) — "Area? [Auth / Payment / Memory / AI / Infra / DevOps / Integrations / Security / Back-end / Front-end]"
4. **Type label** (required) — "Type? [Feature / Bug / Improvement / Test]"
5. **Release project** — "Release? [1=R1 Foundation / 2=R2 Core Intelligence / 3=R3 Launch Ready / 4=Future]"
6. **Estimate** — "Estimate (story points)? [1 / 2 / 3 / 5 / 8]"
   - If 8: warn about sub-issue requirement.

### 7.5 Confirm & Create

Show a summary before running anything:

```
Creating Linear issue from PRD:
  Title:    <title>
  PRD:      prd/<path>.md
  State:    <state>
  Priority: <priority or none>
  Labels:   <Area>, <Type>
  Release:  <project name>
  Estimate: <points>
  Content:  <N resolved sections>

Proceed? [Y/n]
```

Wait for confirmation. Then run, appending flags based on answers:

```bash
npx linear issue create -t "<title>" -d "<description>" -s "<state>" -l "<area>" -l "<type>" -p <priority>
```

Omit `-p` if no priority. Omit `-l` only if the user explicitly overrides the requirement (not recommended).

### 7.6 Update PRD Frontmatter

After the CLI outputs the created issue, parse the identifier (e.g. `BLI-52`) and URL from the output.

Get the issue URL:

```bash
npx linear issue view <ISSUE-ID>
```

Read the PRD file again, then use the Edit tool to add to its frontmatter:

```yaml
linear-issue: BLI-52
linear-issue-url: https://linear.app/...
linear-synced: <YYYY-MM-DD>
```

### 7.7 Update Roadmap

After successful creation and PRD linkage, ask:

```
Update docs/linear-roadmap.md with this issue? [y/N]
```

If yes, read `docs/linear-roadmap.md`, find the appropriate release section, and add the issue to the table using the Edit tool.

Confirm:

```
Linked PRD to BLI-52.
Updated prd/<path>.md with Linear issue metadata.
Updated docs/linear-roadmap.md.
```

---

## 8. Define Flow (`define [<title>]`)

Create a "Needs Definition" issue — for concepts committed to the launch plan but lacking clear definition.

### 8.1 Gather Details

1. **Title** — "Issue title?" (skip if provided as argument)
2. **Concept** — "Describe the rough idea (1–3 sentences)"
3. **Context** — "Any existing context? (related code, PRD references, partial implementations — or Enter to skip)"
4. **Open Questions** — "What questions need answering before this can be built? (one per line)"
5. **Next Step** — "Who should drive the discussion? What format — async comment, sync meeting, PRD draft?"
6. **Area label** (required) — "Area? [Auth / Payment / Memory / AI / Infra / DevOps / Integrations / Security / Back-end / Front-end]"
7. **Type label** (required) — "Type? [Feature / Bug / Improvement / Test]"
8. **Release project** — "Release? [1=R1 / 2=R2 / 3=R3 / 4=Future]"
9. **Priority** — "Priority? [1=Urgent / 2=High / 3=Medium / 4=Low / Enter=none]" (optional for define issues)

### 8.2 Build Description

```markdown
> **This issue needs clearer definition before it can be worked on.**
> It is in Define status until the open questions below are answered.

## Concept

<user's answer>

## Context

<user's answer or "No additional context provided.">

## Open Questions

- [ ] <question 1>
- [ ] <question 2>

## Next Step

<user's answer>
```

### 8.3 Create

State is always **Define**. Always add the `Needs Definition` status label in addition to Area and Type labels. Estimate is always left blank.

```bash
npx linear issue create -t "<title>" -d "<description>" -s "Define" -l "<area>" -l "<type>" -l "Needs Definition"
```

### 8.4 Post-Creation

Display the issue ID and URL. Then ask about roadmap update (same as Section 6.5).

---

## 9. Link Flow (`link <issue-id> <prd-path>`)

Link an existing Linear issue to a PRD without creating a new one.

1. **Validate the issue** — Run `npx linear issue view <issue-id>`. If it errors, tell the user the issue wasn't found and stop.
2. **Locate PRD** — Resolve `<prd-path>` relative to `prd/`. Read it with the Read tool. If not found, tell the user and stop.
3. **Check for existing link** — If the PRD already has `linear-issue` in frontmatter, warn and ask if they want to overwrite.
4. **Update PRD frontmatter** — Use the Edit tool to add `linear-issue`, `linear-issue-url`, and `linear-synced` fields.
5. Confirm:
   ```
   Linked prd/<path>.md → <ISSUE-ID>: <issue title>
   ```

---

## 10. Error Handling

- **CLI not found** — Give install instructions (see Section 0).
- **Auth error** — Tell the user to run `linear auth login`.
- **Issue not found** — Tell the user the identifier and suggest `npx linear issue list` to find valid IDs.
- **Partial sync success** — If the issue was created but frontmatter update failed, tell the user the issue ID so they can run `/linear link <id> <prd-path>` manually.
- **WIP limit exceeded** — Cannot set state to "In Progress". Suggest alternative states or ask user to close/move existing in-progress issues.

---

## 11. Important Reminders

- **Read before edit.** Always read a PRD file before updating its frontmatter. Never blind-write.
- **Confirm before creating.** Always show a summary and wait for `[Y/n]` before running create commands.
- **Enforce labels.** Every issue needs at least one Area label and one Type label. Do not skip this.
- **Enforce estimation.** Every issue needs an estimate before it leaves Backlog. Prompt for it during creation.
- **WIP limit = 6.** Check before setting any issue to "In Progress". Block if at capacity.
- **Roadmap is deprecated.** `docs/linear-roadmap.md` is being retired in favour of the live Linear board + `/build-status`. Don't write to it.
- **CLI owns auth.** Never manage API keys manually — the CLI handles authentication via `linear auth login`.
- **PRD → Linear is `/prd finalize`'s job** (not this skill's); batch prioritisation is `/triage`'s. Keep `linear` to manual, one-off issue CRUD.
- **Minimal scope.** Only create/update what the user explicitly asked for.
