# v0.3 — Guided Storytelling Tours, Editorial Expansion & Lightweight Scale UX

- **Date:** 2026-12-12
- **Status:** Done
- **Branch:** `feat/v03-tours-expansion-scale`
- **Source:** Owner-approved v0.3 scope after PR #2 public launch on `https://agenticmap.dev`
- **Owner time, total:** ~20–30 minutes (Gate 1 approval + PR/editorial review at Gate 2)

## Goal

Turn `agenticmap.dev` from a 35-node static reference map into a narrative-capable, contributor-ready spatial atlas:

1. **OSS Contributor Hygiene:** Dual license (`MIT` for code + `CC-BY-4.0` for editorial graph data & docs), `CONTRIBUTING.md`, GitHub Issue/PR templates, and verified external-contributor CI safety.
2. **Targeted Editorial Expansion:** Grow the curated graph from 35 to ~56–59 nodes (~18–20 per plane) and ~100–110 disciplined edges, balancing thin spots (`personal` domain, `verification-trust` problems, `substrate-context` entities) while keeping zero-hype voice and honest `0 tools` whitespace.
3. **Guided Storytelling Tours & YouTube Presenter Mode:** Declarative `tours.ts` schema validated by `validate-graph.ts`, URL-addressable steps (`?tour=<slug>&step=<n>`), floating bottom-center `TourRail` (`←`/`→`, Copy step link, `showInspector: false` default with 1-click Inspect), and `P` **Presenter Mode** for clean 16:9 screen recording — seeded with 4 flagship 5–7 step tours.
4. **Lightweight Scale UX:** Eased camera choreography (`computeFocusTransform` + animated pan/zoom honoring `prefers-reduced-motion`), Semantic Zoom LOD below `scale < 0.55`, interactive canvas group collapse/expand, Problems-plane `Whitespace (0 tools)` quick filter (`?whitespace=1`), and richer `⌘K` search (including Tours & Whitespace).

**Deliberately deferred to v0.4+:** Canvas minimap, automatic regional sub-clustering (defer until a single plane approaches 35–40+ nodes), multi-hop pathfinder, and the optional external-study / read-only mastery API seam (kept cleanly untouched per `2026-12-12` architecture decision).

## Approach

- **Shared contracts first (T1):** Define `src/graph/tourSchema.ts`, extend `src/graph/urlState.ts` (`tourId`, `tourStep`, `whitespaceOnly`), and extend `scripts/validate-graph.ts` to validate tours alongside nodes/edges before fanning out parallel worktrees.
- **Disjoint parallel worktrees (T2 & T3):** T2 owns `src/data/*` (new nodes, edges, and 4 seed tours). T3 owns pure graph/layout/query/test modules (`src/graph/queries.ts`, `src/graph/compaction.ts`, `src/graph/layout.ts`, `tests/*`). Zero file overlap; both commit cleanly to isolated branches and merge sequentially into `feat/v03-tours-expansion-scale`.
- **UI integration & polish (T4):** Build Tour UI (`TourPickerDialog`, `TourRail`, Presenter Mode), Semantic Zoom LOD + animated camera in `SpatialCanvas.tsx`, `TopBar` Tours/Whitespace triggers, and `CommandPalette` enhancements on top of the merged T2+T3 engine, following `modern-web-guidance` best practices.
- **Verification & review (T5):** Full `/checkpoint`, live browser inspection across desktop (`1440×900`, `1280×800` Dark/Light + Presenter Mode + `<0.55` LOD + collapse) and mobile (`390×844`), independent `reviewer` pass, version bump to `0.3.0`, decisions index updates, and closeout.

- **Rejected:** Putting tours into UI component state instead of a validated data module (risks stale node IDs and blocks community-contributed tours); adding heavy canvas minimaps or auto-clustering at ~18–20 nodes/plane (premature complexity); implementing speculative external-study hooks before a real consumer exists.

## Risks and open questions

- **Tour Rail & HUD clearance on mobile / narrow desktop:** Bottom-center `TourRail` must not collide with `LayerStack` (bottom-left) or `ZoomLegendBar` (bottom-right), especially at `1280×800` and `390×844`. Resolution: explicit responsive positioning + live browser bounding-box verification in T5.
- **Layout height/width growth at ~18–20 nodes/plane:** Adding 6–8 nodes per plane increases canvas span; `tests/layout.test.ts` must continue verifying zero overlap and clean `computeFitTransform` bounds across all viewports and manual group collapse states.
- **External PR friction with `validate:workflow`:** Verify in T1 that data-only external PRs pass `npm run check` cleanly without needing any workflow-kit knowledge.

## Tasks

### T1 — Plan, OSS Hygiene & v0.3 Shared Contracts

- **Status:** Complete
- **Depends on:** None
- **Objective:** Commit this plan and `docs/plans/README.md` update; add `LICENSE` (MIT), `CONTENT-LICENSE` (CC-BY-4.0), `CONTRIBUTING.md`, GitHub Issue/PR templates, and `README.md` license note; define `src/graph/tourSchema.ts` and empty `src/data/tours.ts` export; extend `src/graph/urlState.ts` (`tourId`, `tourStep`, `whitespaceOnly`) and `scripts/validate-graph.ts` (tour validation); verify CI compatibility for external data-only PRs.
- **Success criteria:**
  - Dual-licensing files, `CONTRIBUTING.md`, and `.github/` templates exist and are consistent.
  - `src/graph/tourSchema.ts`, `src/data/tours.ts`, `src/graph/urlState.ts`, and `scripts/validate-graph.ts` compile and validate cleanly.
  - `npm run check` passes with zero errors on the feature branch.
- **Verification:**
  - `npm run check`

### T2 — Editorial Expansion (+21 Nodes, ~45 Edges) & 4 Flagship Guided Tours

- **Status:** Complete
- **Depends on:** T1
- **Parallel with:** T3
- **Objective:** Expand `src/data/concepts.ts` (+6 concepts), `src/data/problems.ts` (+7 problems), `src/data/entities.ts` (+8 entities), and `src/data/edges.ts` (+40–50 disciplined edges), keeping zero-hype editorial tone, concrete SWE analogs/failure modes, explicit `targets`/`exposes` pairs, `lastReviewed: '2026-12-12'`, and balanced `personal`/`verification-trust`/`substrate-context` coverage. Author 4 flagship 5–7 step guided tours in `src/data/tours.ts`:
  1. `verification-wall` — *The Verification Wall: Why Coding Agents Fail After "Done"*
  2. `beyond-vibe-coding` — *Beyond Vibe Coding: Anatomy of a Disciplined Agent Harness*
  3. `personal-agents-stuck` — *Why Personal Agents Are Still Stuck (and Where the Whitespace Is)*
  4. `agency-and-trust` — *The Agency & Trust Gap: From Prompt Injection to Scoped Capabilities*
- **Success criteria:**
  - Graph reaches 56+ nodes (18 concepts, 18 problems, 20 entities) with at least 3–4 honest `0 tools` whitespace problems.
  - Every tour has 5–7 crisp, zero-hype steps with valid node IDs, matching planes, `showInspector: false` default (unless intentionally toggled), and tight narration.
  - `npm run validate:graph`, `npm run typecheck`, and `npm test` pass with zero errors.
- **Verification:**
  - `npm run typecheck && npm run validate:graph && npm test`
- **Escalate if:** Any new node or tour step requires changing `src/graph/schema.ts` or `src/graph/tourSchema.ts` enums.

### T3 — Scale UX Pure Engine (Manual Collapse, Focus Camera, Whitespace Lens & Tests)

- **Status:** Complete
- **Depends on:** T1
- **Parallel with:** T2
- **Objective:** Extend the pure graph/geometry layer (`src/graph/queries.ts`, `src/graph/compaction.ts`, `src/graph/layout.ts`) and test suite (`tests/*.test.ts`) to support:
  - Optional `manuallyCollapsedGroups?: ReadonlySet<PlaneGroupId>` in `projectPlane()` so users can toggle any group bar closed/open on canvas (reusing `collapsedGroups` layout bars, while preserving anchor visibility if a user manually toggles).
  - `whitespaceOnly?: boolean` filter support in `matchesFilters()` (matching zero-tool unsolved problems on the Problems plane; non-blocking on other planes) and tour/whitespace search helpers in `queries.ts`.
  - `computeFocusTransform(layout, targetNodeIds, viewport, insets)` in `layout.ts` to compute an eased camera framing transform for one or more target/highlighted nodes (clamped cleanly within `[MIN_SCALE, MAX_SCALE]`).
  - Unit tests covering tour/whitespace URL round-trips (`tests/urlState.test.ts`), manual collapse & whitespace filters (`tests/compaction.test.ts`), and `computeFocusTransform` + collapsed-group geometry invariants (`tests/layout.test.ts`).
- **Success criteria:**
  - All new pure functions are deterministic, strictly typed, and free of DOM/React coupling.
  - Existing and newly added Node unit tests pass with zero overlap regressions.
- **Verification:**
  - `npm run typecheck && npm test`
- **Escalate if:** Manual collapse or `computeFocusTransform` requires altering `PlaneProjection` in a way that breaks existing `SpatialCanvas.tsx` compilation.

### T4 — Guided Tours UI, Presenter Mode, Semantic Zoom LOD & Scale Controls

- **Status:** Complete
- **Depends on:** T2, T3
- **Objective:** Integrate T2 and T3 onto `feat/v03-tours-expansion-scale`, verify `npm run check`, then build the v0.3 UI layer (loading `modern-web-guidance` first):
  - `src/components/TourPickerDialog.tsx` — native `<dialog>` tour chooser with tour metadata, step count, estimated duration, and keyboard support.
  - `src/components/TourRail.tsx` — frosted floating narrative card docked cleanly bottom-center with step progress, headline + narration, `Prev`/`Next` (`←`/`→`), `Inspect details` toggle, `Copy step link` (`?tour=&step=`), `Presenter Mode` (`P`), and `Exit` (`Esc`).
  - **Presenter Mode (`P`):** CSS/state mode on `.atlas-viewport.presenter-mode` that hides non-essential HUD (`TopBar` filters, `ZoomLegendBar`) for crisp 16:9 YouTube walkthrough recording while keeping a minimal `Exit Presenter (P)` pill and `TourRail` visible.
  - **Semantic Zoom LOD & Eased Camera (`src/components/SpatialCanvas.tsx`):**
    - Smooth rAF-eased transform animation (~300ms cubic-out, instant when `prefers-reduced-motion: reduce`) for `focusNodes()`, `fitToScreen()`, and tour step transitions.
    - Semantic Zoom LOD class (`lod-overview` when `scale < 0.55`) rendering high-legibility overview cards (larger title + crisp status/whitespace badge, hiding small summary copy).
    - Clickable group headers & collapsed group bars to manually collapse/expand groups on canvas.
    - Visual emphasis ring for tour `highlightIds[]`.
  - **HUD & `⌘K` upgrades (`TopBar.tsx`, `CommandPalette.tsx`, `App.tsx`, `app.css`):**
    - `Tours` trigger button in `TopBar` + Problems-plane `Whitespace (0 tools)` filter toggle.
    - `CommandPalette` includes a `Guided Tours` section plus `whitespace` keyword matching.
    - Full Dark + Light theme token parity and responsive desktop/mobile clearance.
- **Success criteria:**
  - Every tour can be launched from `TopBar`, `⌘K`, or direct URL `?tour=<slug>&step=<n>`, stepped via buttons or `←`/`→`, copied as a deep link, and toggled into `P` Presenter Mode.
  - Zooming below `55%` cleanly transitions cards to Overview LOD; clicking group headers collapses/expands them without overlapping edges or cards.
  - `npm run check` passes cleanly.
- **Verification:**
  - `npm run check`

### T5 — Checkpoint, Real Browser QA, Independent Review & Closeout

- **Status:** Complete
- **Depends on:** T4
- **Objective:** Run `/checkpoint` and live browser QA across `1440×900`, `1280×800` (Dark + Light, Tour stepping, Presenter Mode, `<55%` LOD, manual group collapse, Whitespace filter), and `390×844` mobile; dispatch independent `reviewer` on the plan and full diff; reproduce and fix all Critical/Major findings (plus worthwhile polish); bump `package.json` to `0.3.0`; record durable decisions in `docs/decisions.md` and `docs/decisions/*.md`; compress execution log into Completion summary and open PR for owner review.
- **Success criteria:**
  - Zero console errors, zero failed requests, zero HUD overlap on desktop and mobile.
  - Independent `reviewer` returns `APPROVE` (or all material findings fixed and re-verified).
  - Full `npm run check` green and plan closed out cleanly.
- **Verification:**
  - `npm run check` + live browser inspection log + `reviewer` report.

The execution log lives beside this file, in `2026-12-12-v03-tours-expansion-scale-log.md` (see the plans README).

## Concurrency

T2 and T3 run concurrently after T1 commits the shared tour/URL contracts, validator updates, OSS hygiene files, and plan to `feat/v03-tours-expansion-scale`.

| Task | Concurrent with | Worker/session | Writes files? | Base ref | Isolation | Shared mutable resources | Integration |
|---|---|---|---:|---|---|---|---|
| T2 | T3 | Executor (`inherit`) | Yes | `feat/v03-tours-expansion-scale` (T1 commit) | Worktree | None (runs `npm ci` in worktree) | Merge to `feat/v03-tours-expansion-scale` |
| T3 | T2 | Executor (`inherit`) | Yes | `feat/v03-tours-expansion-scale` (T1 commit) | Worktree | None (runs `npm ci` in worktree) | Merge to `feat/v03-tours-expansion-scale` |

- **Reason:** T2 (editorial data expansion + 4 seed tours) and T3 (pure layout/collapse/camera/filter engine + unit tests) touch completely disjoint files and take roughly equal time, cutting critical-path wall time with zero merge conflict risk.
- **Isolation:** Each worker runs in its own isolated `git worktree` branched from T1's commit; Lead keeps the main checkout clean until sequentially merging T2 and T3.
- **Base ref:** Exact SHA of T1 commit on `feat/v03-tours-expansion-scale` (recorded in `-log.md` before dispatching T2/T3).
- **Tracked inputs available:** Yes — T1 commits `src/graph/tourSchema.ts`, `src/data/tours.ts`, `src/graph/urlState.ts`, and `scripts/validate-graph.ts`; each worktree runs `npm ci` to provision `node_modules/`.
- **Shared resources:** None (`npm run dev` on port `5173` and live browser QA are reserved exclusively for Lead in T5 after T4 integrates).
- **Output ownership:**
  - T2 owns: `src/data/concepts.ts`, `src/data/problems.ts`, `src/data/entities.ts`, `src/data/edges.ts`, `src/data/tours.ts`.
  - T3 owns: `src/graph/queries.ts`, `src/graph/compaction.ts`, `src/graph/layout.ts`, `tests/compaction.test.ts`, `tests/layout.test.ts`, `tests/urlState.test.ts`.
- **Integration method:** Merge T2 and T3 worktree branches sequentially into `feat/v03-tours-expansion-scale`, run `npm run check`, then remove disposable worktrees before starting T4.

## Completion summary

- **Delivered:** Shipped `agentic-map` v0.3.0 on branch `feat/v03-tours-expansion-scale` (ready for owner review & merge into `main`):
  - **OSS Contributor Hygiene (T1):** Dual licensing (`LICENSE` MIT + `CONTENT-LICENSE` CC-BY-4.0), `CONTRIBUTING.md`, GitHub Issue templates (`propose-node`, `challenge-claim`, `bug-report`, `config`), PR template, and verified external-PR CI compatibility.
  - **Editorial Expansion & 4 Flagship Guided Tours (T2):** Expanded the property graph from 35 → **56 nodes** (18 concepts, 18 problems, 20 entities) and 61 → **111 disciplined edges**, balancing thin spots (`personal`, `verification-trust`, `substrate-context`), preserving 5 honest `0 tools` whitespace problems, stamping `lastReviewed: '2026-12-12'` strictly on the 21 new nodes, and authoring 4 graph-validated 6-step guided tours (24 steps total) in `src/data/tours.ts`.
  - **Scale UX Pure Engine & Tests (T3):** Added manual group collapse (`manuallyCollapsedGroups` + `isManuallyCollapsed`) across all layout modes including all-collapsed edge cases, `computeFocusTransform` camera framing, `whitespaceOnly` filter lens + `getWhitespaceProblems()`/`getTourById()`, and expanded native Node unit tests to **24 passing tests** across 4 suites.
  - **Guided Tours UI, Presenter Mode & Scale UX (T4):** Built `TourPickerDialog`, `TourRail` (`←`/`→`, Copy step link, `showInspector: false` default + 1-click Inspect), `P` Presenter Mode for clean 16:9 recording, eased rAF camera choreography (honoring `prefers-reduced-motion`), Semantic Zoom Overview LOD (`<55%`), interactive group header collapse/expand, Problems-plane `0 tools (5)` lens, and `⌘K` Tours + Whitespace search.
  - **Decisions & Release Hygiene (T5):** Recorded durable decisions for declarative graph-validated guided tours and dual licensing (`docs/decisions.md`, `docs/decisions/architecture.md`, `docs/decisions/process.md`) and bumped `package.json` to `0.3.0`.
- **Deviations from the approved plan:**
  - Kept `query: string` as the 3rd parameter of `matchesFilters(node, domainFilter, query, beyondVibeOnly, whitespaceOnly = false)` and `contentBounds: Rect` as the 1st parameter of `computeFitTransform` to preserve full backward compatibility with existing callers.
  - When both a Guided Tour and `NodeInspector` are open on desktop (or on `<= 1120px` desktops during a tour), docked `TourRail` cleanly on the bottom-left and hid `LayerStack` so zero HUD elements overlap at any width.
- **Follow-ups:** Defer canvas minimap, regional auto-clustering (until any single plane reaches ~35–40+ nodes), multi-hop pathfinder, and optional external-study / mastery API seam to v0.4+.
- **Review:** Independent `reviewer` (`CHANGES_REQUIRED`: 0 Critical, 3 Major, 3 Minor) + live browser QA surfaced 3 Major findings and 3 Minor items. All were reproduced before fixing and re-verified live:
  - **Major #1 (`TourRail` vs `LayerStack`/`ZoomLegendBar` overlap with Inspector open at `1440×900`, `1280×800`, and `901–1072px`):** Reproduced live (`26.91px` overlap at `1440×900`, `109.95px` + `7.21px` at `1280×800`); fixed via corridor centering + bottom-left docking when Inspector is open; re-verified `0px` overlap across `1440×900`, `1280×800`, and `960×800` (both with and without Inspector).
  - **Major #2 (Mobile `390×844` `.topbar-actions` overflow on Problems plane):** Confirmed missing `flex-wrap: wrap` in `src/styles/app.css:300-304`; fixed with `flex-wrap: wrap; max-inline-size: 100%;`; re-verified live on `/?plane=problems` at `390×844` with all 6 action buttons strictly inside `[0, 390]` and `0px` horizontal overflow.
  - **Major #3 (`TourRail` primary `Next`/`Finish` CTA contrast failure):** Reproduced via WCAG luminance check (`4.32:1` dark, `3.07:1` light vs `4.5:1` AA); switched to `var(--btn-primary-bg)` + `#ffffff` (`6.29:1` dark, `7.90:1` light); re-verified live in Dark & Light themes.
  - **Minor #4–#6:** Widened collapsed group bars to `304×44px` with single-line ellipsis truncation, inverted `.atlas-zone-toggle` to valid `<h2><button>` accordion markup, tracked/cleared `TourRail` clipboard timer ref, fixed `onToggleWhitespace` plane jump when disabling, updated `tests/layout.test.ts` title and `README.md` Project Layout, and clamped `.lod-overview .node-title` to 2 lines (verified `0` overflows across all 18 Foundations nodes at `54%` zoom).
- **Checks:**
  ```text
  $ npm run typecheck
  exit 0
  > tsc -b --noEmit

  $ npm test
  exit 0
  # tests 24 | suites 4 | pass 24 | fail 0

  $ npm run validate:graph
  exit 0
  Graph check: 56 nodes (18 concepts, 18 problems, 20 entities), 111 edges, 4 tours (24 steps).
  Graph validation PASSED.

  $ npm run validate:workflow
  exit 0
  workflow check: all passed

  $ npm run build
  exit 0
  ✓ 1654 modules transformed.
  dist/assets/index-BzINFwhh.css  61.89 kB │ gzip:  12.59 kB
  dist/assets/index-BwTgkm1j.js  401.07 kB │ gzip: 122.81 kB

  Live check: http://localhost:5175/ verified in real browser across 1440×900, 1280×800 (Dark + Light, Presenter Mode, Tour+Inspector), 960×800, and 390×844 mobile — 0 console errors, 0 failed network requests, 0 HUD overlaps, 0 LOD card text overflows.
  ```
- **Missed by:** n/a
