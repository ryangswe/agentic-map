# Agentic Computing Map

An opinionated, zero-hype interactive reference map of the agentic computing landscape, modeled as a **typed property graph** (`concept`, `problem`, `entity` nodes + sparse typed edges) rendered through **multiple curated views** (Concept Map, Fault Lines, Neighborhood Explorer, Ecosystem Directory). Built in public with Vite, React, and TypeScript.

This file is harness-neutral and serves as the shared source of truth for Antigravity (Gemini), Claude Code (via `CLAUDE.md` → `@AGENTS.md`), and any other coding agent.

## Layout

- `src/graph/schema.ts` — Shared graph contract (`GraphNode`, `GraphEdge`, `EdgeKind`, `DomainId`, `StratumId`, status enums). Views and `scripts/validate-graph.ts` both depend on this schema.
- `src/graph/queries.ts` — Pure graph traversal and projection helpers (neighbors, 1-hop/2-hop ego-graph, problem coverage, domain/search filtering).
- `src/data/` — Graph content split cleanly by node kind (`concepts.ts`, `problems.ts`, `entities.ts`, `edges.ts`, `index.ts`).
- `src/components/` — Four view projections (`ConceptMapView`, `FaultLinesView`, `NeighborhoodView`, `EcosystemView`), `NodeInspector`, `LegendDialog`, and `ThemeToggle`.
- `scripts/validate-graph.ts` — Deterministic zero-AI graph integrity checker (duplicate IDs, dangling edges, semantic edge rules, stale `lastReviewed` checks).
- `docs/decisions.md` — Short index of lasting architectural or editorial decisions that future sessions should not re-litigate without reading first.

## Commands (run from repository root)

- Install: `npm install`
- Dev server: `npm run dev`
- Typecheck: `npm run typecheck`
- Graph integrity check: `npm run validate:graph`
- Production build: `npm run build`
- Full checkpoint: `npm run check`

## Editorial & graph modeling rules

- **Never force connections.** Add an edge only when clicking it teaches a reader something non-obvious. A company or problem does not need to connect cleanly to every layer.
- **Distinguish solving from exposing.** If a tool solves one problem while creating another (e.g., coding agents solving execution while exposing verification/review gaps), model both edges explicitly (`targets` and `exposes`).
- **Keep freshness honest.** Every node carries `lastReviewed` (`YYYY-MM-DD`). Update it only when you actually re-verified the node's claims against current reality.
- **Zero-hype voice.** Prefer concrete failure modes, traditional SWE analogs, and explicit maturity/market labels over marketing copy.

## Working agreements (harness-neutral)

- **Branch before non-trivial work** once git is initialized (`git checkout -b <slug>`); never push directly to `main` without owner sign-off.
- **Stage explicit paths**; avoid `git add .`.
- **Two strikes:** if the same build, typecheck, or graph check fails twice, stop patching symptoms and diagnose the root cause before a third attempt.
- **Verify before claiming done:** run `npm run check` and inspect UI changes in a real browser before calling work complete.
- **Cross-harness handoffs:** when stopping mid-task or switching between Claude Code and Antigravity, record current state and next step in `docs/HANDOFF.md` rather than relying on chat history.
- **Record lasting decisions** in `docs/decisions.md` (direction, schema changes, rejected alternatives).

## Owner-only actions

- Merging to `main`, publishing/deploying publicly, or making external posts.
