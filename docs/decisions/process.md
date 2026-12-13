# Decisions — Process & tooling

Full rationale for this theme's decisions, newest first. The lean, auto-loaded index is
`docs/decisions.md`.

---

## 2026-12-12 — Adopted dual licensing (MIT code + CC-BY-4.0 editorial content)

**Status:** live, indexed

**Context.** `agentic-map` combines reusable TypeScript/React spatial-canvas code with curated, opinionated reference prose, taxonomy, failure modes, and guided-tour narrations under `src/data/` and `docs/`. Plain MIT is idiomatic for code, while Creative Commons Attribution 4.0 International provides clear, human-readable attribution norms when educators, writers, or video creators quote or remix editorial prose and taxonomy.

**Decision.** License repository source code under the MIT License (`LICENSE`) and editorial content under `src/data/` and `docs/` under CC-BY-4.0 (`CONTENT-LICENSE`), documented consistently in `README.md`, `CONTRIBUTING.md`, and `.github/PULL_REQUEST_TEMPLATE.md`.

**Rejected.** Plain MIT for everything (weaker attribution norms for non-code editorial prose/slides) or non-commercial/share-alike licenses like CC-BY-NC/SA (adds unnecessary friction for educators, commercial newsletters, and OSS contributors).

---

## 2026-12-11 — Adopted the full workflow kit (Claude Code + Antigravity)

**Status:** live, indexed

**Context.** `agentic-map` is built in public across multiple sessions and two coding-agent
harnesses (Antigravity and Claude Code). As the graph schema, curated views, and editorial content
grow, sessions need shared repo-committed guardrails, review checklists, durable milestone plans,
and cross-session handoffs that travel with the repository.

**Decision.** The repository uses the full `agent-workflow` kit
(github.com/ryangswe/agent-workflow) configured for both `claude` and `antigravity`: shared kit
files in `.agent-workflow/`, tool-specific agents/skills/rules/hooks in `.claude/` and `.agents/`,
a structured decisions record in `docs/decisions.md` + `docs/decisions/`, milestone plans in
`docs/plans/`, and `.agent-workflow/check.py` enforced via `npm run check` and CI. Managed files
are updated with `workflow-kit sync`; `AGENTS.md`, `CLAUDE.md`, and these docs are the repository's
own. Internal process notes and decisions are safe to commit publicly, keeping any private project
data out.

**Rejected.** Keeping ad-hoc `AGENTS.md` instructions with no automated drift check or dedicated
review/planning roles; using a plugin-only setup that would not travel to cloud sessions or
collaborators' checkouts.

---

## 2026-11-28 — Kept `AGENTS.md` canonical with `CLAUDE.md` importing `@AGENTS.md`

**Status:** live, indexed

**Context.** Development switches between Antigravity (which reads `AGENTS.md`) and Claude Code
(which reads `CLAUDE.md`). Maintaining two parallel instruction files causes rules and commands to
drift immediately.

**Decision.** Keep `AGENTS.md` as the single canonical harness-neutral instruction file, and keep
`CLAUDE.md` starting with `@AGENTS.md` so Claude Code imports the same shared instructions.

**Rejected.** Maintaining separate `AGENTS.md` and `CLAUDE.md` files or putting project rules only
in `CLAUDE.md` (which Antigravity does not auto-load as its primary instruction file).
