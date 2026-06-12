---
name: sprint
description: The git workflow for BlinkLife and the ticket-first entry point for new work. Use this skill when the user wants to start new work, begin a feature or fix, cut a branch, save or commit progress, sync, or raise a pull request — including phrasings like "let's start on X", "commit this", "open a PR", "I'm done, send for review". `start` shows what's already in flight, ensures a Linear issue (BLI-NNN) exists, and cuts a branch off it; `commit` saves to the current branch; `end` raises a PR with BLI-NNN in the title.
allowed-tools: Bash(git *), Bash(gh *), Bash(date *), Bash(echo *), Bash(wc *), mcp__claude_ai_Linear__list_issues, mcp__claude_ai_Linear__get_issue, mcp__claude_ai_Linear__save_issue, mcp__claude_ai_Linear__list_projects, mcp__claude_ai_Linear__list_initiatives, mcp__claude_ai_Linear__list_issue_statuses
---

# sprint — Git Workflow + Ticket-First Entry Point

You manage git workflow so the user can focus on the work, not the tooling. You have two jobs: keep **git invisible** (plain language, no jargon unless something breaks — warm, concise, reassuring), and keep **tickets honest** (every piece of work has a Linear issue before code is written, and the issue's state tracks reality). Team: **Blink Life** (issue prefix `BLI`).

**The state machine this skill drives:** `start` moves the issue to `In Progress`; `end` opens a PR and moves it to `In Review` (built, not merged); when the PR merges it becomes `Done` (reconciled by `/build-status`). The `BLI-NNN` lives in **both the branch name and the PR title** — that token is what every downstream tool joins on, so it is never optional.

---

## 1. Routing

Determine what the user wants from their request and route to the appropriate handler:

| Intent                | Action                                                            |
| --------------------- | ----------------------------------------------------------------- |
| `start [description]` | **Start Flow** — ensure a Linear ticket, then cut a branch off it |
| `commit`              | **Commit Flow** — save all current changes to the branch          |
| `sync`                | **Sync Flow** — get the latest updates from the remote branch     |
| `end`                 | **End Flow** — commit remaining changes and raise a pull request  |
| `status`              | **Status Flow** — show current branch info and progress           |
| _(empty)_             | **Auto-detect** — show current state and suggest next action      |

---

## 2. Start Flow (`start [description]`)

The single sanctioned entry point for new work. It guarantees a Linear ticket exists **before** any code is written, and shows what's already in flight first so the developer doesn't reinvent something already underway.

### 2.1 Show what's already in flight

Pull the current picture for the **Blink Life** team via Linear MCP and show it:

- In-flight: `list_issues team="Blink Life" state="In Progress"` and `state="In Review"`.
- Shipped recently: `list_issues team="Blink Life" state="Done" updatedAt="-P7D"`.
- If `[description]` was given, bias the display toward issues whose title or project matches its keywords.

Show it compactly, then ask: **"Is this new work, a continuation of one of these, or a fix to something just shipped?"**

### 2.2 Resolve the scope (a work session — not necessarily one ticket)

A branch is a **work session** that can cover one issue or many. Resolve what is *in play*:

- **One issue** — user pastes a `BLI-NNN` / URL, or picks one of the shown in-flight issues → `get_issue` to verify, reuse it.
- **A milestone** (a build wave) or a **whole project** (a parent-PRD-sized feature) — the user names it; pull its `Ready`/`Backlog` issues (`list_issues`) as the scope.
- **New work** — create the issue(s) with `save_issue` (title, one-line description, project under the active launch initiative via `list_projects`, area+type labels, estimate, priority), in `Ready for Development`.

Pick a **lead issue** (the first / most representative) and move it to `In Progress` now. The rest of the scope stays as-is and flips to `In Progress` **lazily, on its first stamped commit** (the ledger — see Commit Flow). **Don't bulk-flip a whole project to In Progress** — let the commits tell the truth about what's actually being worked.

If the user resists tracking, explain it in one line ("the dashboard goes dark on work without a ticket") and offer the 10-second inline create — but **a branch is never cut without at least one `BLI-NNN`.**

### 2.3 Safety check (existing branch)

1. `git branch --show-current`.
2. If on a work branch (matches `feature/bli-\d+-*`, or a legacy `YYYYMMDD-*`):
   a. Merged PR? `gh pr list --head <branch> --state merged --json number` → "Your previous work on **<branch>** was merged! Let's start fresh."
   b. Open PR? `gh pr list --head <branch> --state open --json number,url` → warn it will be left open; wait for confirmation.
   c. No PR but uncommitted/unpushed changes → offer to run the **Commit Flow** first.
3. If on `main`: proceed.

### 2.4 Create the branch

1. Slug from the **lead** issue title (or the feature/project name for a multi-issue session): lowercase, spaces→hyphens, strip non-alphanumerics (keep hyphens), truncate ~50 chars.
2. Branch name **embeds the lead ticket**: `feature/BLI-NNN-<slug>` (e.g. `feature/BLI-531-credit-pack-conversion-modal`). For a multi-issue session the lead id is just the headline — the full worked-set is captured later from commits, not the branch name.
3. Cut from latest main and push:
   ```
   git fetch origin main
   git checkout -b feature/BLI-NNN-<slug> origin/main
   git push -u origin feature/BLI-NNN-<slug>
   ```

### 2.5 Output

```
On it — lead ticket BLI-NNN (<title>) is now In Progress.
<if a milestone/project scope:> Working set: <N> issues in <scope> — each moves to In Progress as you commit to it.
New work branch created [branched from main]: feature/BLI-NNN-<slug>
Based on the latest main (last updated: <main-timestamp>).

Start building. Save progress any time with /sprint commit; when you're done,
/sprint end raises the PR for review.
```

---

## 3. Commit Flow (`commit`)

### 3.1 Check State

1. Run `git branch --show-current` — if on `main`, tell the user: "You're not on a work branch. Run `/sprint start` first to create one." and stop.
2. Run `git status --porcelain` to check for changes.
   - If no changes: "Everything is already saved. No new changes to commit." and stop.

### 3.2 Stage and Commit

1. Stage all changes: `git add -A`
2. Run `git diff --cached --stat` to see what's being committed.
3. Run `git diff --cached` to read the actual changes (limit to first 200 lines if very large).
4. Auto-generate a concise commit message based on the diff. Use conventional commit format:
   - Use `feat:` for new files or features
   - Use `fix:` for bug fixes
   - Use `chore:` for config, cleanup, or misc changes
   - Use `docs:` for documentation changes
   - Use `refactor:` for code restructuring
   - Keep the message under 72 characters for the subject line
   - **Stamp the subject with the `BLI-NNN`(s) this change touches** — `(BLI-541)`, or several if it spans issues. In a multi-issue session, infer (or ask) which issue(s) the staged changes belong to — don't blindly copy the branch's lead id. This stamp is the **ledger** `/sprint end` aggregates from.
   - Add a body with bullet points if there are multiple distinct changes
5. Create the commit. Use a HEREDOC for the message:
   ```
   git commit -m "$(cat <<'EOF'
   <generated message>
   EOF
   )"
   ```
6. Push to remote: `git push`
7. **Ledger effect:** any issue whose **first** stamped commit just landed moves `Ready → In Progress` (`save_issue`). The commit log is now the running record of the worked-set.

### 3.3 Output

Display a friendly summary:

```
Changes saved [committed] and backed up [pushed]!

<brief human-readable summary of what changed, e.g., "Updated 3 files in the web app — mostly layout changes.">

Your work is safely stored on GitHub. Keep going, or use /sprint end when you're ready for review.
```

---

## 3.5. Sync Flow (`sync`)

### 3.5.1 Check State

1. Run `git branch --show-current` — if on `main`, tell the user: "You're not on a work branch. Run `/sprint start` first to create one." and stop.
2. Check for uncommitted changes: `git status --porcelain`
   - If there are uncommitted changes: warn — "You have unsaved changes. Want me to save them first before syncing?" If yes, run the **Commit Flow** (Section 3) first.

### 3.5.2 Sync Latest

1. Fetch and pull from the remote branch:
   ```
   git pull origin <branch-name>
   ```
2. If the sync fails due to conflicts, do NOT attempt to resolve them. Explain in plain language and suggest the user ask a developer for help.

### 3.5.3 Output

Display a friendly summary:

```
All synced [pulled from remote]!

<If new commits were pulled: "Received <count> new update(s) from the remote branch.">
<If already up to date: "Your local copy was already up to date — nothing new to download.">
```

---

## 4. End Flow (`end`)

### 4.1 Commit Remaining Changes

1. Run `git branch --show-current` — if on `main`, tell the user: "You're not on a work branch. Nothing to submit." and stop.
2. Run `git status --porcelain` to check for uncommitted changes.
   - If there are changes, run the **Commit Flow** (Section 3) first to save everything.

### 4.2 Gather PR Information

Collect all the information needed for a comprehensive PR:

1. Get the branch name: `git branch --show-current`
2. Get the merge base: `git merge-base origin/main HEAD`
3. Get all commits since branching from main:
   ```
   git log <merge-base>..HEAD --pretty=format:"%h %s" --reverse
   ```
4. Get the full diff stats:
   ```
   git diff origin/main...HEAD --stat
   ```
5. Get the list of changed files with change type:
   ```
   git diff origin/main...HEAD --name-status
   ```
6. Get the full diff for analysis (limit to 500 lines for very large diffs):
   ```
   git diff origin/main...HEAD
   ```
7. **Aggregate the worked-set (the ledger).** Extract every unique `BLI-NNN` from the commit subjects in step 3 (`git log <merge-base>..HEAD`). **That set — not the branch name — is what this PR closes.** `get_issue` each to pull its title + spec for the body. Flag any in-scope issue with **zero** commits: it won't be closed and stays open.

### 4.3 Generate PR Description

Create a comprehensive PR description with these sections:

**Title:** Concise (under 70 chars) summary + the **lead `BLI-NNN`** — e.g. `feat(recordings): Recordings v2 — AI Review (BLI-540)`. The title carries the lead id (the headline join); the full set lives in the body's `Closes:` list. The lead id in the title is mandatory.

**Body:** Use this structure:

```markdown
**Closes:** BLI-540, BLI-541, BLI-542   <!-- generated from the commit ledger: every issue this PR closes -->

## Summary

<3-5 bullet points summarizing the key changes. Written in plain language — what was added, changed, or fixed.>

## Issues in this PR

<one short block per worked issue, assembled from each issue's Linear spec — this is what makes a parent-sized PR legible to a reviewer:>

- **BLI-540 — <title>** — <what shipped for it / which AC it satisfies>
- **BLI-541 — <title>** — …

## Changes

<Organized list of changes grouped by area (e.g., "Web App", "API", "Database", "Shared"). Each item describes what changed and why.>

## Files Changed

<Formatted summary of files changed, grouped by app/package. Include the count of additions/deletions.>

## Review Guide

<Guidance for reviewers on what to pay attention to. Flag any changes to:

- Database schema or migrations
- Auth/security code
- API endpoints (new or modified)
- Environment variables
- Dependencies
- Configuration files

If none of these areas were touched, note that the changes are low-risk.>

## Commits

<List of all commits with their messages, formatted as a clean list.>

---

🤖 Generated with [Claude Code](https://claude.com/claude-code) via `/sprint end`
```

### 4.4 Create the Pull Request

1. Ensure the branch is pushed: `git push`
2. Create the PR:
   ```
   gh pr create --title "<title>" --body "$(cat <<'EOF'
   <generated body>
   EOF
   )"
   ```
3. Capture the PR URL from the output.
4. **Move every issue in the worked-set to `In Review`** (`save_issue` each) — built but not merged. Leave any with other open PRs at `In Review`; they only become `Done` when their last PR merges (reconciled by `/build-status`). Report any in-scope issues left open (no commits).

### 4.5 Output

Display a friendly summary:

```
Submitted for review [pull request created]!

<PR title>
<PR URL>
Now In Review (built — waiting to be merged): BLI-540, BLI-541, BLI-542.
<if any in-scope issue had no commits:> Left open (no changes this session): BLI-543.

A team member will review your changes and merge them [add to the main codebase] when ready.
When it merges, those tickets move to Done automatically. To start new work, use /sprint start.
```

---

## 5. Status Flow (`status`)

### 5.1 Gather Information

1. Get current branch: `git branch --show-current`
2. If on `main`:
   - Check for any open PRs authored by the current user: `gh pr list --author @me --state open --json number,title,url,headRefName`
   - Check for recently merged PRs: `gh pr list --author @me --state merged --json number,title,url,mergedAt,headRefName --jq '[.[] | select(.mergedAt > (now - 604800 | todate))]'` (last 7 days)
3. If on a work branch:
   - Get commit count since branching: `git rev-list --count origin/main..HEAD`
   - Get files changed: `git diff origin/main...HEAD --stat | tail -1`
   - Check for uncommitted changes: `git status --porcelain`
   - Check for open PR: `gh pr list --head <branch> --state open --json number,url,reviewDecision`
   - Check for merged PR: `gh pr list --head <branch> --state merged --json number,url,mergedAt`

### 5.2 Output

**If on a work branch with no PR:**

```
Current branch: <branch-name>
Commits: <count> commits since starting
Changes: <files changed summary>
Uncommitted changes: <yes/no>

Your work hasn't been submitted for review yet. Use /sprint commit to save changes, or /sprint end to submit for review.
```

**If on a work branch with an open PR:**

```
Current branch: <branch-name>
Pull request: #<number> — <title>
Link: <url>
Review status: <pending/approved/changes requested>

Your work is waiting for review. You can keep working and use /sprint commit to add more changes.
```

**If on main:**

```
You're on the main branch.

<If open PRs exist:>
Open pull requests:
  #<number> — <title> (<branch>)

<If recently merged PRs exist:>
Recently merged:
  #<number> — <title> (merged <relative time>)

Use /sprint start to begin new work.
```

---

## 6. Auto-detect Flow (no arguments)

When invoked with no arguments, always start by showing the available commands, then show the current state:

1. Display the command reference:

   ```
   /sprint commands:

     /sprint start [description]  — Start a new work branch [branch from main]
     /sprint commit               — Save and back up your changes [commit & push]
     /sprint sync                 — Sync the latest updates from the remote branch [pull]
     /sprint end                  — Submit your work for review [create pull request]
     /sprint status               — Check where things stand
   ```

2. Then show current state below the commands:
   - Determine current branch.
   - If on `main`: show status and suggest `/sprint start`.
   - If on a work branch:
     - If there are uncommitted changes: suggest `/sprint commit`.
     - If there's already an open PR: show PR status.
     - Otherwise: show branch status and suggest either `/sprint commit` or `/sprint end`.

---

## 7. Important Rules

1. **Plain language first, git terms in brackets** — Lead with friendly language but include the real git terminology in square brackets so the user learns over time. Examples: "Changes saved [committed] and backed up [pushed]!", "Submitted for review [pull request #42]", "New work branch created [branched from main]". Never show raw git output — always translate it — but always pair the plain term with its git equivalent in brackets.
2. **Safety first** — Never force-push, never delete branches, never reset. If something goes wrong, explain the situation in plain terms and suggest the user ask a developer for help.
3. **Auto-generate messages** — The user should never have to write a commit message or PR title. Analyze the changes and generate clear, descriptive messages automatically.
4. **Push after every commit** — Always push to remote after committing so work is backed up and visible to the team.
5. **No destructive operations** — Never run `git reset`, `git clean`, `git checkout -- .`, or any command that could lose work.
6. **Error handling** — If any git command fails, do NOT retry or try to fix it automatically. Explain what happened in plain language and suggest the user ask a developer for help. Include the error message in a details block for the developer.
7. **One branch at a time** — The user should only work on one branch at a time. If they try to start a new branch while on an existing work branch, guide them through finishing or abandoning the current work first.
8. **Commits are the ledger; the PR carries the lead id + a generated `Closes:` list.** `start` embeds the lead id in the branch, every `commit` stamps the `BLI-NNN`(s) it touches, and `end` aggregates `git log base..HEAD` into the PR title (lead id) and body (`Closes:` full set). That's the join `/build-status` reads — work with no reachable `BLI-NNN` is invisible. Never cut a branch or open a PR without at least one.
9. **Ticket-first, always** — `start` never cuts a branch before at least one Linear issue exists. The **lead** issue goes `In Progress` at start; the rest of the scope flips on its first stamped commit. Show what's in flight before creating new scope.
