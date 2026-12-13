# Decisions — Architecture & scope

Full rationale for this theme's decisions, newest first. The lean, auto-loaded index is
`docs/decisions.md`.

---

## 2026-12-12 — Modeled Guided Tours as declarative graph-validated data with Presenter Mode

**Status:** live, indexed

**Context.** As `agenticmap.dev` expanded past 35 nodes toward ~56+ nodes and began supporting YouTube walkthroughs and structured learning, first-time readers needed narrative entry points across all three spatial planes without turning the codebase into brittle hardcoded wizard flows.

**Decision.** Define Guided Tours as a declarative, strongly typed data contract (`src/graph/tourSchema.ts` + `src/data/tours.ts`) validated deterministically by `scripts/validate-graph.ts` (node existence, plane consistency, highlight visibility, non-empty narration) and exposed via shareable `?tour=<slug>&step=<n>` URL state, bottom-center `TourRail` (`showInspector: false` default with 1-click Inspect), and a `P` Presenter Mode for clean 16:9 recording.

**Rejected.** Hardcoding walkthrough choreography inside React components (decays silently when node IDs or planes change and blocks community-authored tours) or authoring standalone Markdown slide decks decoupled from the live interactive property graph.

---

## 2026-12-12 — Kept agentic-map separate at agenticmap.dev with a thin optional integration seam

**Status:** live, indexed

**Context.** `agentic-map` is a public, fast-moving macro landscape atlas (concepts, open problems, volatile companies/tools) with zero backend or login friction. We evaluated folding it into an authenticated companion study application or sharing a subdomain/cookie origin versus keeping it standalone.

**Decision.** Keep `ryangswe/agentic-map` as a separate, public, zero-backend static repository hosted on its own domain (`https://agenticmap.dev`) on Cloudflare Pages. Reserve only a thin, additive bridge if we later connect it to a companion study app: optional deep-link references on `ConceptNode`/`ProblemNode` (for public study modules only), plus an optional read-only mastery overlay fetched via a scoped read-only token over explicit CORS rather than shared session cookies.

**Rejected.** Merging `agentic-map` into an authenticated stateful app repo (couples a public static atlas's deploy cadence and visual language to backend/auth infrastructure) or sharing parent-domain session cookies across a public static subdomain (unnecessarily expands authenticated cookie/CSRF trust boundaries).

---

## 2026-12-11 — Replaced the 4-tab UI with a 3-plane anchor-compacted Spatial Atlas on a custom SVG+HTML pan/zoom canvas

**Status:** live, indexed

**Context.** v0.1 projected the flat property graph across three card-grid tabs plus a separate `NeighborhoodView` constellation tab. As node count scales toward 50–100+ items, separate card grids lose spatial continuity while a standalone ego-graph tab fragments cross-plane navigation. Meanwhile, `@xyflow/react` v13 (~262 KB minified / ~88 KB gzipped) targets interactive graph editors and relies on DOM measurement loops that complicate collapsing unrelated groups during cross-plane compaction.

**Decision.** Preserving the flat typed property graph (`2026-11-28`), replace the 4-tab layout with a dark-first 3-plane Spatial Atlas (`Foundations`, `Problems`, `Ecosystem`) featuring anchor-compacted cross-plane navigation inside preserved group containers, explicit `problemGroup` and `ecosystemGroup` schema metadata validated by `scripts/validate-graph.ts`, and a custom deterministic SVG+HTML pan/zoom canvas (`src/graph/layout.ts` + `SpatialCanvas`).

**Rejected.** Keeping `NeighborhoodView` as a fourth tab (splits exploration context), deriving Problem/Ecosystem groups heuristically from `stratum`/`origin` (breaks cleanly adding new tools or organizational gaps), or adopting `@xyflow/react` (doubles JS bundle for editor capabilities we do not use and adds parent-container reflow friction).

---

## 2026-11-28 — Modeled data as a flat typed property graph decoupled from visual projections

**Status:** live, indexed

**Context.** The agentic computing landscape has concepts (abstractions/primitives), real-world
failure modes and economic problems, and commercial/open-source entities. Many entities span
multiple architectural layers, solve one problem while exposing another (e.g., coding agents
solving execution while exposing review/verification gaps), and connect to problems across domains.

**Decision.** Model the underlying dataset in `src/graph/schema.ts` and `src/data/` as a flat typed
property graph with three node kinds (`concept`, `problem`, `entity`) and sparse, intentionally
unforced typed edges (`depends_on`, `breaks_at`, `causes`, `implements`, `targets`, `exposes`,
`integrates_with`, `competes_with`), verified deterministically by `scripts/validate-graph.ts`.
Render four curated projections (`ConceptMapView`, `FaultLinesView`, `NeighborhoodView`,
`EcosystemView`) over that single graph.

**Rejected.** A rigid 3-plane tree or strict layered hierarchy, which forces artificial one-to-one
mappings for many-to-many tools and problems and hides trade-offs where solving one gap exposes
another.

---

## 2026-11-28 — Scoped architecture to general agentic computing with domain filter lenses

**Status:** live, indexed

**Context.** Software engineering agents currently have the richest ecosystem and clearest failure
modes, but the underlying primitives (tool use, memory, sandboxing, verification, orchestration)
apply across personal and enterprise agentic computing as well.

**Decision.** Scope the schema and UI to general agentic computing with first-class domain filter
lenses (`universal`, `swe`, `personal`, `enterprise`), while seeding v1 deepest on SWE and
universal cross-cutting gaps where editorial signal is highest.

**Rejected.** Restricting the data model exclusively to SWE coding agents (would require a breaking
schema redesign later) or trying to seed every vertical thinly at v1 (would dilute the zero-hype
editorial standard).
