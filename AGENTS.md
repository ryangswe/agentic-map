# Agentic Computing Map

An opinionated, zero-hype interactive reference map of the agentic computing landscape, modeled as a **typed property graph** (`concept`, `problem`, `entity` nodes + sparse typed edges) rendered as a dark-first **3-plane Spatial Atlas** (`01 · Foundations`, `02 · Problems`, `03 · Ecosystem`) with anchor-compacted cross-plane navigation. Built in public with Vite, React, and TypeScript, and shared across Antigravity and Claude Code (`CLAUDE.md` imports `@AGENTS.md`).

## Layout

- `src/graph/schema.ts` — Shared graph contract (`GraphNode`, `GraphEdge`, `EdgeKind`, `PlaneId`, `DomainId`, `StratumId`, `ProblemGroupId`, `EcosystemGroupId`, status enums). Views, data modules, and `scripts/validate-graph.ts` must change together when this contract changes.
- `src/graph/` — Pure graph traversal, projection, and geometry modules (`queries.ts`, `compaction.ts`, `urlState.ts`, `layout.ts`).
- `src/data/` — Graph content split by node kind (`concepts.ts`, `problems.ts`, `entities.ts`, `edges.ts`, `index.ts`).
- `src/components/` — Custom pan/zoom `SpatialCanvas`, floating HUD (`TopBar`, `LayerStack`, `ScopePill`, `ZoomLegendBar`), `NodeInspector`, `CommandPalette`, `LegendDialog`, and `ThemeToggle`.
- `src/styles/` — Dark-first Obsidian design tokens (`tokens.css`) and spatial atlas styling (`app.css`).
- `tests/` — Native Node unit tests (`compaction.test.ts`, `urlState.test.ts`, `layout.test.ts`).
- `scripts/validate-graph.ts` — Deterministic zero-AI graph integrity checker (duplicate IDs, dangling edges, semantic edge rules, group IDs, `lastReviewed` format, whitespace reporting).
- `docs/decisions.md` & `docs/decisions/` — Auto-loaded decisions index and per-theme detail files.
- `docs/plans/` — Durable milestone plans (`README.md`, `_template.md`, dated plans).

## Commands (run from the repository root)

- Install: `npm install`
- Dev server: `npm run dev`
- Typecheck: `npm run typecheck`
- Unit tests: `npm test`
- Graph integrity check: `npm run validate:graph`
- Workflow check: `python3 .agent-workflow/check.py`
- Production build: `npm run build`
- Full checkpoint: `npm run check`

## Editorial & graph modeling rules

- **Never force connections.** Add an edge only when clicking it teaches a reader something non-obvious. A company or problem does not need to connect cleanly to every layer.
- **Distinguish solving from exposing.** If a tool solves one problem while creating another (e.g., coding agents solving execution while exposing verification/review gaps), model both edges explicitly (`targets` and `exposes`).
- **Keep freshness honest.** Every node carries `lastReviewed` (`YYYY-MM-DD`). Update it only when you actually re-verified the node's claims against current reality.
- **Zero-hype voice.** Prefer concrete failure modes, traditional SWE analogs, and explicit maturity/market labels over marketing copy.

## Working agreements

- **Never change files on the default branch** (`main`). Branch first (`git checkout -b <slug>`). `.agent-workflow/hooks/guard-default-branch.py` blocks edits, `git commit` and pushes to it as a backstop, but does not judge other shell writes (`sed -i`, `>>`).
- Record decisions a later session could plausibly reopen (direction, architecture, contracts, security, rejected alternatives): one line in the auto-loaded index @docs/decisions.md and the full entry in its `docs/decisions/<theme>.md`. The index header sets the format and budget.
- **Size the task first, and say which lane in one line.** A *small change* (a few files, easy to revert, and no change to a shared contract, security or privacy posture, or product behaviour) takes the short lane: branch, change, `/checkpoint`, one `reviewer` pass, then a pull request whose description ends with the checkpoint's check records and a `Decision:` line if one was made. No plan, no decisions-record entry, no closeout. Anything bigger, or a small change that grows, takes the full process. A `Decision:` line is promoted to the decisions record only if a later session could reopen it.
- For large milestones, write the plan to `docs/plans/YYYY-MM-DD-<slug>.md` from `docs/plans/_template.md`, so a fresh session can execute it from the file alone. Keep its `Status:` line and the active list in `docs/plans/README.md` current.
- This file loads in every session, and the workflow check caps its size (14 KB combined with `CLAUDE.md`). Always-on text is for a rule every session needs; add some only by cutting some. Procedures go in a skill, area rules in each tool's rules folder (`.claude/rules/` with a `paths:` header, `.agents/rules/` with a `trigger:` header).

## Orchestration and delegation

For non-trivial work the lead session is the orchestrator: it owns the goal, the architecture, the task graph, integration and every exchange with the owner. Workers are the kit's agents (`planner`, `architect`, `executor`, `reviewer`, `Explore`) in each tool's agents folder; their report formats live there, and the reviewer's checklists in `.agent-workflow/review-checklists.md`.

- **Milestone specs: do not edit files until the architecture and the first small change are explained and approved.** Inspect read-only first.
- Decompose work into tasks with dependencies, success criteria and verification. **Price the work in the owner's hours**: they are the scarcest resource.
- Work directly when a task is small, tightly coupled or cheaper to do than to brief. Delegate when work can run concurrently, is self-contained, would flood the lead's context, or needs a fresh judgment. Every worker gets a bounded task and ends with SUCCESS, ESCALATE or BLOCKED; on ESCALATE or BLOCKED, stop the tasks that depend on it and update the plan.
- Present the task graph, delegation and approval gates **before dispatching code-writing workers**, unless the owner has authorised autonomous work. Read-only workers need no approval. Ask before anything that changes product behaviour, architecture, compatibility, security or privacy posture, production data, scope or cost.

### Owner-only actions (each time, never implied by plan approval)

- Merging into `main`.
- Publishing or deploying publicly.
- Making external posts or announcements.

### Models

- **The lead runs on the strongest model**, chosen at the start of a session and not switched during it. Each model has its own prompt cache, so a switch re-reads the whole conversation uncached; ask `architect`, or start a session. Each agent's model and effort are set in its agent file; when a plan task names a stronger model, dispatch it on that one.
- **Keep the lead's context small.** The lead does not read a decisions theme file or a plan over ~30 KB itself; `Explore` fetches the entry or task it needs.

### Concurrency

- Before running workers at the same time, or beside another lead session, load the `parallel-work` skill.
- Every concurrent code-writing worker gets its own worktree. Stage explicit paths; never `git add .` or a whole directory.
- **Single-instance resources & fresh worktrees:** `npm run dev` binds Vite's default port `5173` (pass `--port <n>` if running a second server). Fresh worktrees do not carry `node_modules/`; run `npm ci` (or `npm install`) in a new worktree before running typecheck, build, or graph checks there.

### Review, integration and closeout

- Run `/checkpoint` (the `checkpoint` skill) after each integrated step. Inspect UI changes in a real browser before declaring UI work complete.
- **Two strikes:** when the same test, typecheck, graph check, or build error survives two fix attempts, stop patching. Ask `reviewer` (or `architect` when the cause is unclear) for a root-cause read before a third attempt; a worker reports ESCALATE instead.
- Before declaring non-trivial work done, run `reviewer` with fresh context on the plan and the diff. Passing tests are not proof. Fix the material findings, re-run the checks.
- Reproduce a Critical or Major finding before fixing it, preferably as a failing test. One that won't reproduce is recorded as `Unconfirmed: <title> (tried: <what>)` in the plan's `Review:` line, or in the pull request description when there is no plan, never dropped.
- Ending a session mid-task, switching harnesses (Antigravity ↔ Claude Code), switching topic, or past ~300–400k tokens: run `/handoff` (the `handoff` skill). It records state in the repository and prints a short prompt for the next session. Don't let a conversation be the only place work's state lives.
- Weekly, at a handoff, or when worktrees pile up: run `/gc` (the `gc` skill) to remove worktrees and branches whose work is already in `main`.
- **Close out:** the plan's `Status:` line and the active list; the execution log compressed into the completion summary, with the checkpoint's check records in its `Checks:` field and in the pull request description; decision lines that meet the index bar; a short summary for the owner.
- **Bugs already on the default branch:** the fix's PR description carries one `Missed by:` line per bug, naming the check that should have caught it, and the fix adds that check (review checklist 7).

<!-- Workflow kit (full). Every agent tool this repository uses reads this file.
`workflow-kit sync` updates the kit's managed files; this file is the repository's own. -->
