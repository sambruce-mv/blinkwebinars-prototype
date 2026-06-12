---
name: watch
description: Watch and review a video (URL or local path) using video-editing rules. Downloads with yt-dlp, extracts auto-scaled frames with ffmpeg, pulls a timestamped transcript (captions or Whisper), then produces a structured craft review — hook, pacing, cuts, audio, composition, ending — with timestamped specifics. Falls back to open Q&A if the user asks a specific question instead of "review this".
argument-hint: "<video-url-or-path> [question or 'review']"
allowed-tools: Bash, Read, AskUserQuestion
homepage: https://github.com/bradautomates/claude-video
license: MIT
user-invocable: true
---

# /watch — Review a video like an editor

Adapted from [bradautomates/claude-video](https://github.com/bradautomates/claude-video) (MIT). The pipeline is unchanged: a Python script downloads the video, extracts frames as JPEGs at an auto-scaled fps, pulls a timestamped transcript, and prints frame paths. You then `Read` each frame so you actually see the video.

**What this version does differently:** by default, it produces a structured _editing review_ — not an open-ended summary. The user pasted a URL because they want feedback against video-editing rules: hook, pacing, cuts, audio, composition, ending. Lead with that. Only fall back to free-form Q&A if the user asked a specific question.

---

## Step 0 — Setup preflight

`python3` on macOS/Linux. On Windows substitute `python`.

```bash
python3 "${CLAUDE_SKILL_DIR}/scripts/setup.py" --check
```

<100ms. Exit 0 → silent, proceed. Non-zero → handle:

| Exit | Meaning                                 | Action                                                                                                                                                                                                                                           |
| ---- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `2`  | Missing `ffmpeg` / `ffprobe` / `yt-dlp` | `python3 "${CLAUDE_SKILL_DIR}/scripts/setup.py"` (auto-installs via brew on macOS)                                                                                                                                                               |
| `3`  | No Whisper API key                      | Run installer to scaffold `~/.config/watch/.env`, then ask user via `AskUserQuestion` whether they have a Groq (preferred — cheaper/faster) or OpenAI key. Write to `~/.config/watch/.env`. If they decline, run downstream with `--no-whisper`. |
| `4`  | Both                                    | Install, then ask for key                                                                                                                                                                                                                        |

Within a session, skip Step 0 on follow-up `/watch` calls.

---

## Step 1 — Parse input

Two parts: **source** (URL or path) and **mode**.

- `/watch https://youtu.be/abc` — no extra args → **review mode** (default)
- `/watch https://youtu.be/abc review` — explicit → **review mode**
- `/watch https://youtu.be/abc what happens at 2:30?` — has a question → **Q&A mode** (answer the question, skip the rubric)
- `/watch ./cut-v3.mp4 review the hook only --start 0 --end 5` — focused review of a section

If the user gave a URL but no mode, default to **review mode**. Don't ask which mode they want — that's the whole point of the default being review.

---

## Step 2 — Run the watch script

```bash
python3 "${CLAUDE_SKILL_DIR}/scripts/watch.py" "<source>"
```

Optional flags (pass through verbatim):

- `--start T` / `--end T` (`SS`, `MM:SS`, `HH:MM:SS`) — focus on a section. fps auto-scales denser.
- `--max-frames N` — lower cap for tighter token budget
- `--resolution W` — frame width (default 512; bump to 1024 only if reading on-screen text matters)
- `--fps F` — override auto-fps (clamped to 2)
- `--whisper groq|openai` — force a backend
- `--no-whisper` — frames-only

### Frame budget reference

Token cost scales with frame count. The script auto-scales:

| Duration | Full-scan budget               |
| -------- | ------------------------------ |
| ≤30s     | ~30 frames                     |
| 30s-1min | ~40                            |
| 1-3min   | ~60                            |
| 3-10min  | ~80                            |
| >10min   | 100 (sparse — warning printed) |

For videos >10 min where the user's review request is general, **ask whether they want a focused pass on a specific section** before burning tokens on a sparse full-video scan. If they want overall structure feedback, run the full pass and acknowledge the sparseness in your review.

Focused-mode budgets (when `--start`/`--end` is set):

| Range   | Budget                  |
| ------- | ----------------------- |
| ≤5s     | up to 10 frames @ 2 fps |
| 5-15s   | up to 30 frames @ 2 fps |
| 15-30s  | up to 60                |
| 30-60s  | up to 80                |
| 60-180s | 100 (capped)            |

Frame timestamps are absolute (real video timeline), not offset.

---

## Step 3 — Read every frame in parallel

The script prints a list of frame paths with `t=MM:SS` timestamps. Issue a single message with parallel `Read` tool calls — one per frame — so you see the whole sequence at once. JPEGs render directly as images.

---

## Step 4 — Output

### 4a. Review mode (default)

Produce a structured review. Keep it tight and concrete — every claim cites a timestamp.

```
# Video Review — <Title>

**Source:** <url-or-filename>
**Duration:** <MM:SS> · **Frames analyzed:** N · **Transcript:** captions | whisper (groq) | whisper (openai) | none

## Headline
<One sentence: would this perform? What's the single biggest lever?>

## Hook (0:00–0:05)
<What's on screen. What's said. Does it answer "why should I keep watching?" within 3 seconds. Specific fix if weak.>

## Pacing & Cuts
<Cut frequency, dead air, energy curve. Cite timestamps where it drags or rushes. e.g. "0:42–0:58 holds on a single static shot for 16s — break it with a B-roll cutaway or a graphic.">

## Visuals & Composition
<Framing, lighting, on-screen text legibility, motion. Flag specific frames that are off (e.g. headroom, axis, blown highlights).>

## Audio
<From the transcript and any audio cues you can infer: filler words, dead air, audible levels issues. If transcript was from Whisper with low confidence in a region, note it.>

## Structure
<Does the video have a clear setup → development → payoff? Where does it lose the thread? Suggest a re-cut if the structure is off.>

## Ending (last 10s)
<Is there a clear close, CTA, or loop? Or does it just stop?>

## Top 3 fixes (ranked)
1. [timestamp] — <specific change> — <why it matters>
2. [timestamp] — <specific change> — <why it matters>
3. [timestamp] — <specific change> — <why it matters>
```

Rules for the review:

- **Every observation cites a timestamp.** "The pacing drags" is useless; "0:42–0:58 holds a single static shot for 16s" is actionable.
- **Be specific about fixes, not just problems.** Don't say "the hook is weak" — say "open with the 0:23 reveal as the first frame; tease the question, then cut to the talking head."
- **Don't flatter.** If the video is good, say what specifically works and why so they keep doing it. If it has problems, say so plainly. The user pasted this because they want signal, not encouragement.
- **Skip sections that don't apply.** If the video has no on-screen text, don't comment on text legibility. Brevity > completeness.
- **Acknowledge sparseness.** For long videos with a sparse-scan warning, say "frame coverage is thin past 10 min — re-run with `--start MM:SS --end MM:SS` for a denser pass on a specific section."

### 4b. Q&A mode

If the user asked a specific question, answer it directly with timestamp citations. Skip the rubric. Mention the rubric output is available if they want it: "Want a full editing review too? Re-run with `/watch <url>`."

---

## Step 5 — Cleanup

The script prints a working directory at the end. If the user is unlikely to follow up on this video, delete it: `rm -rf <dir>`. If they're iterating on the same video, leave it.

---

## Transcription

Native captions first (free, instant via yt-dlp). Fallback: extract mono 16kHz audio and ship to Whisper.

- **Groq** `whisper-large-v3` (preferred — cheaper/faster). Key: `console.groq.com/keys`.
- **OpenAI** `whisper-1` (fallback). Key: `platform.openai.com/api-keys`.

Both keys live in `~/.config/watch/.env`. `--whisper openai` to force, `--no-whisper` to skip.

## Failure modes

- **Setup preflight failed** → run installer, ask for key via `AskUserQuestion` if needed.
- **No transcript available** → proceed frames-only, tell the user, and note the audio section of the review will be limited.
- **Long video warning** → acknowledge in review; offer focused re-run.
- **Download fails** → if login-required or region-locked, tell the user plainly. Don't retry blindly.
- **Whisper request fails** → retry with the other backend (`--whisper openai` or vice versa). If both fail, proceed frames-only.

## Token efficiency

Frames dominate cost. ~80 frames at 512px is roughly 50–80k image tokens. Transcript is cheap. Don't bump `--resolution` past 512 unless the user needs to read on-screen text.

If the user asks a follow-up about a video you already watched in this session, **do not re-run the script** — the frames and transcript are already in your context. Answer from what you have.

## Security & permissions

This skill:

- Runs `yt-dlp` locally to download the video (request goes directly to the host the URL points at)
- Runs `ffmpeg` / `ffprobe` locally to extract frames + audio
- Sends extracted audio (not video) to Groq's or OpenAI's transcription API only when captions are unavailable and Whisper is enabled
- Writes the working directory under the system tmp dir (or `--out-dir`)
- Reads / creates `~/.config/watch/.env` (`0600`) for API keys

It does **not** upload the video itself, log API keys, or share keys between providers.

**Bundled scripts:** `scripts/watch.py` (entry), `scripts/download.py` (yt-dlp), `scripts/frames.py` (ffmpeg), `scripts/transcribe.py` (caption + Whisper orchestration), `scripts/whisper.py` (Groq/OpenAI clients), `scripts/setup.py` (preflight + installer). Review before first run.

## Attribution

Forked from [bradautomates/claude-video](https://github.com/bradautomates/claude-video) (MIT, © 2026 Bradley Bonanno). The Python scripts are unmodified. The skill prompt was rewritten for BlinkLife to default to structured editing reviews.
