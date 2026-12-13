# Decisions index

One short line per **live** decision, so every session sees the settled surface cheaply and does
not re-litigate it. **This index is auto-loaded every session**, so every byte is paid by every
conversation. The *why*, the rejected alternatives and every past decision live in the per-theme
detail files under `docs/decisions/` named in each heading. **Before reopening or contradicting a
decision, read its detail entry**: `rg -A2 '^## 20'` on the theme file lists every entry with its
status; read that entry only, not the file.

**What earns an entry:** a choice a future session could plausibly reopen: direction,
architecture, contracts, security and privacy posture, licensing, or an alternative that was tried
and rejected. **Not an entry:** experiment results, details settled inside an approved plan, and
anything the code already shows.

**Format and budget** (checked by `.agent-workflow/check.py`):
- `- YYYY-MM-DD — <decision>`, newest first under its theme, at most 250 characters (aim for about
  150).
- Each detail entry opens with `**Status:**` `live, indexed`, `live, not indexed`, `superseded by
  <date>`, `withdrawn` or `record` (results only). Update it when its line goes. An entry covered
  by a line of another date says `live, indexed — under the <date> line`.
- Add the full entry (context, decision, rejected alternatives) to the matching
  `docs/decisions/<theme>.md` as `## YYYY-MM-DD — <decision>`, newest first, `---` between
  entries. Start a new theme file only if none fits, and add its section here.
- The whole index stays under 20 KB. Near it, prune lines first.
- Each theme file stays under 40 KB. Near it, move superseded, withdrawn and record entries to
  `docs/decisions/archive/<theme>.md`, which nothing loads; git keeps them findable either way.

---

## Architecture & scope · `docs/decisions/architecture.md`

- 2026-12-12 — Modeled Guided Tours as declarative graph-validated data (`tourSchema.ts` + `tours.ts`, `?tour=&step=`) with Presenter Mode (`P`) rather than hardcoded UI state.
- 2026-12-12 — Kept agentic-map as a separate public static repo hosted at agenticmap.dev, reserving only a thin optional external-study link and read-only mastery API seam.
- 2026-12-11 — Replaced the 4-tab UI with a 3-plane anchor-compacted Spatial Atlas on a custom SVG+HTML pan/zoom canvas (over @xyflow/react) with explicit Problem/Entity group fields.
- 2026-11-28 — Modeled data as a flat typed property graph (`concept`, `problem`, `entity` + sparse typed edges) decoupled from views, because real entities and problems are many-to-many.
- 2026-11-28 — Scoped architecture to general agentic computing with domain filter lenses (`universal`, `swe`, `personal`, `enterprise`), seeded deepest on SWE and universal gaps for v1.

## Process & tooling · `docs/decisions/process.md`

- 2026-12-12 — Adopted dual licensing: MIT (`LICENSE`) for code and CC-BY-4.0 (`CONTENT-LICENSE`) for editorial graph data and docs (`src/data/`, `docs/`).
- 2026-12-11 — Adopted the full workflow kit (Claude Code + Antigravity): decisions record, review gates, plans, hooks, and `.agent-workflow/check.py`.
- 2026-11-28 — Kept `AGENTS.md` as the canonical harness-neutral instruction file with `CLAUDE.md` importing `@AGENTS.md` for seamless switching between Antigravity and Claude Code.
