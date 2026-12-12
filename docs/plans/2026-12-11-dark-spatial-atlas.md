# Dark Spatial Atlas (v0.2)

- **Date:** 2026-12-11
- **Status:** Done
- **Branch:** `feat/dark-spatial-atlas`
- **Source:** Owner-approved Stitch spatial atlas design spec (v0.2 rebuild)
- **Owner time, total:** ~1.5 hours (0.5h upfront sign-off; 1.0h final live review & merge)

## Goal

Rebuild `agentic-map` from its v0.1 4-tab card dashboard into the v0.2 **Dark Spatial Atlas**: a dark-first (`#090C12`) pan/zoom spatial canvas across 3 unified planes (`01 · Foundations`, `02 · Problems`, `03 · Ecosystem`) with frosted glass HUD panels, closed inspector on landing, `⌘K` command palette, URL-addressable navigation, and **anchor-compacted cross-plane navigation** that scales cleanly to 50–100+ nodes without losing spatial groupings or forcing fake connections.

This milestone deliberately does **not** add new graph content beyond grouping metadata on the existing 35 nodes and 61 edges, server-side persistence, collaborative editing, or manual node-dragging/reordering.

## Approach

Keep the flat typed property graph (`src/data/*`) as the single source of truth while extending `src/graph/schema.ts` and `scripts/validate-graph.ts` together with explicit `PlaneId`, `ProblemGroupId`, and `EcosystemGroupId` grouping metadata so Plane 02 and Plane 03 containers do not rely on fragile heuristics. Replace `ConceptMapView`, `FaultLinesView`, `EcosystemView`, and `NeighborhoodView` with:

1. **Pure Graph Projection & Compaction Engine (`src/graph/compaction.ts`, `src/graph/queries.ts`, `src/graph/urlState.ts`)**: computes live **MAP LAYERS** badges (`Anchor`, `N linked`, `0 linked`), same-plane dim/compaction sets, cross-plane connected subsets inside preserved groups, `Relation to <anchor>` rationales, and URL state (`plane`, `anchor`, `inspect`, `domain`, `lens`).
2. **Deterministic Spatial Layout & Corridor Edge Router (`src/graph/layout.ts`)**: computes synchronous card, group-container, collapsed-bar, and SVG corridor edge coordinates (`depends_on`, `causes`, `integrates_with`, `competes_with`) with zero external graph-layout dependencies and full Node.js unit-test coverage.
3. **Custom Pan/Zoom SVG+HTML Canvas + Frosted Glass HUD (`src/components/*`, `src/styles/*`)**: CSS `translate3d`/`scale` viewport with drag/wheel/pinch/Fit controls (reserving space for the open right-side Field Manual drawer), `⌘K` `<dialog>` palette, floating centered `ScopePill`, and dark-first obsidian tokens.

**Confirmed UX & technical decisions (2026-12-11):**
- **Domain lenses (`universal`):** Keep `'universal'` in `DomainId`; top-bar pills are `All · SWE · Personal · Enterprise`, where `SWE`/`Personal`/`Enterprise` match `node.domains.includes(domain) || node.domains.includes('universal')`.
- **Spotlight vs. hide:** Domain lenses and `Beyond Vibe Coding` act as non-destructive spotlights (dim non-matching nodes to ~22% while preserving spatial positions & clickability; on `03 · Ecosystem`, `Beyond Vibe Coding` spotlights entities directly connected to `beyondVibeCoding` concepts/problems).
- **Theme:** First-time visitors always land in Obsidian dark mode (`#090C12`) regardless of OS `prefers-color-scheme: light`; retain a compact icon-only `ThemeToggle` for bright-light readability/accessibility.
- **Typography:** Bundle `@fontsource-variable/inter` and `@fontsource-variable/jetbrains-mono` for offline/zero-FOUT rendering.
- **Ecosystem placement:** `superlogical-rex` lives in `runtimes-protocols` (`Runtimes & Protocols`, 4/4/2/2 balanced groups).
- **Rejected:** `@xyflow/react` (~262 KB min / ~88 KB gzipped doubles the JS payload for unneeded graph-editor mechanics and introduces ResizeObserver measurement friction when dynamically collapsing/reflowing parent group containers); keeping `NeighborhoodView` as a 4th tab (superseded by in-context anchor compaction across the 3 planes); deriving Ecosystem/Problem groups from `stratum`/`origin`.

Decision record entry recorded in `docs/decisions.md` and `docs/decisions/architecture.md` in T1.

## Risks and open questions

- **Open-stage collision risk**: Floating `ScopePill`, bottom-left `LayerStack`, bottom-right `ZoomLegendBar`, and right-side `NodeInspector` can collide at `1280×800` or `390×844` unless the open stage track reserves `--inspector-reserve` and `fitToViewport` accounts for HUD/drawer padding. Verified explicitly in T4 and T5.

## Tasks

### T1 — Branch, Plan Registration, Schema Contract, Grouping Metadata, Validator & Decisions

- **Status:** Complete
- **Depends on:** None
- **Objective:** Create `feat/dark-spatial-atlas`, commit this plan and update `docs/plans/README.md`, record the architectural decision in `docs/decisions.md` and `docs/decisions/architecture.md`, extend `src/graph/schema.ts` with `PlaneId`, `PLANES`, `ProblemGroupId`, `PROBLEM_GROUPS`, `EcosystemGroupId`, and `ECOSYSTEM_GROUPS`, populate `problemGroup` and `ecosystemGroup` in `src/data/problems.ts` and `src/data/entities.ts`, update `scripts/validate-graph.ts`, add `"test": "node --test tests/*.test.ts"` + include `"tests"` in `tsconfig.node.json`, and install `@fontsource-variable/inter` + `@fontsource-variable/jetbrains-mono`.
- **Success criteria:**
  - `src/graph/schema.ts`, `src/data/problems.ts`, `src/data/entities.ts`, and `scripts/validate-graph.ts` agree on all 11 problems and 12 entities' explicit group IDs.
  - `scripts/validate-graph.ts` fails on any missing or unknown `problemGroup` / `ecosystemGroup`.
  - `docs/plans/README.md`, `docs/decisions.md`, and `docs/decisions/architecture.md` pass `.agent-workflow/check.py`.
  - Committed cleanly on `feat/dark-spatial-atlas` as the base ref for concurrent T2/T3 worktrees.
- **Verification:**
  - `npm run typecheck && npm run validate:graph && npm run validate:workflow`

### T2 — Graph Compaction Engine, URL State, Deterministic Spatial Layout & Unit Tests

- **Status:** Complete
- **Depends on:** T1
- **Objective:** Implement pure TypeScript modules for: (a) updated `matchesFilters` supporting `universal`-inclusive domain lenses + `beyondVibeOnly` spotlight (including Ecosystem 1-hop propagation) + keyword matching (`src/graph/queries.ts`); (b) anchor-compacted cross-plane and same-plane projection engine (`src/graph/compaction.ts`) computing live Layer Stack badges, collapsed vs. expanded groups (`X of Y · Z unrelated collapsed`), typed `RelationBadge[]` relative to `anchorId`, intra-plane edges among connected nodes, and `getAnchorRelation(nodeId, anchorId)`; (c) URL state parser/serializer (`src/graph/urlState.ts`) handling `plane`, `anchor`, `inspect`, `domain`, `lens` + legacy v0.1 `?view`/`?node` migration; (d) deterministic spatial layout & corridor SVG edge router (`src/graph/layout.ts`) computing non-overlapping group rects, collapsed bars, title-only node rects, edge paths routed around cards, and bounding boxes for `Fit` zoom; and (e) full `node --test` suites in `tests/`.
- **Success criteria:**
  - Zero runtime dependencies added; all modules compile under `tsconfig.app.json` and `tsconfig.node.json` strict mode using erasable TypeScript syntax (`node --test` runnable directly).
  - Unit tests verify: 35 nodes across 3 planes, exact Layer Stack counts (including `walled-garden-blocking` -> `0 linked` on Foundations and Ecosystem, `trusting-done` -> `vantle` (`targets`) + `cognition-devin`/`claude-code` (`exposes`) + intra-plane edges on Ecosystem), URL round-trips + invalid-ID resilience, and deterministic layout invariants (zero card-to-card overlaps and all cards inside parent group bounds across all 3 planes and all 35 anchor-compacted states).
- **Verification:**
  - `npm run typecheck && npm test`
- **Model:** Strongest available `executor` model (`inherit`).
- **Escalate if:** Any card/group layout across the 3 planes cannot remain overlap-free without dynamic text-height measurement, or `node --test` hits non-erasable TS syntax constraints.
- **Parallel with:** T3

### T3 — Obsidian Design System, Typography, Frosted Modals, Command Palette & Field Manual Drawer

- **Status:** Complete
- **Depends on:** T1
- **Objective:** Rebuild `index.html`, `src/styles/tokens.css`, `src/styles/app.css`, `src/main.tsx`, `ThemeToggle.tsx`, `LegendDialog.tsx`, `NodeInspector.tsx`, and create `CommandPalette.tsx` (`<dialog>`):
  - Dark-first Obsidian palette (`#090C12` canvas + radial dot grid, `#0F141E` @ 80% + `backdrop-filter: blur(14px)` frosted HUD panels, crisp hairline borders, plane accents `#6366F1` indigo / `#F43F5E` coral / `#10B981` emerald, `@fontsource-variable/inter` + `@fontsource-variable/jetbrains-mono`), plus calibrated optional light-mode tokens.
  - `ThemeToggle.tsx`: always lands in dark mode unless `'light'` is explicitly stored in `localStorage`.
  - `CommandPalette.tsx`: native `<dialog>` (`closedby="any"` + fallback), `⌘K` / `Ctrl+K` / `/` search across all 3 planes with plane badges, maturity/status dots, and keyboard arrow/`Enter` jump.
  - `NodeInspector.tsx`: floating right-side frosted-glass Field Manual drawer (`400px` desktop, responsive bottom sheet `< 900px`), removing `Explore neighborhood` and adding: optional **`Relation to <anchor>`** callout box (when inspecting a node inside an anchor-compacted view), **`Focus map on this node`** explicit pivot button (when `node.id !== anchorId`), clickable relations list, `Copy link`, and `lastReviewed` footer.
  - `LegendDialog.tsx`: updated for the 3-plane Spatial Atlas, `0 tools` whitespace cue, sparse honesty, and `⌘K` / `Esc` / `Fit` shortcuts.
- **Success criteria:**
  - All components compile cleanly with zero dependencies on `src/graph/layout.ts` or `src/graph/compaction.ts` (consuming `schema.ts` and `queries.ts` + props).
  - WCAG AA contrast verified across dark-first and light-mode tokens and `prefers-reduced-motion` honored.
  - `CommandPalette` supports full keyboard navigation and clean focus return on close.
- **Verification:**
  - `npm run typecheck && npm run build`
- **Escalate if:** Frosted glass borders/text fail WCAG AA contrast or `<dialog>` modal stacking conflicts with `ThemeToggle` / `LegendDialog`.
- **Parallel with:** T2

### T4 — Custom Pan/Zoom Spatial Canvas, Floating HUD & App Integration

- **Status:** Complete
- **Depends on:** T2, T3
- **Objective:** Merge T2 and T3 onto `feat/dark-spatial-atlas`, then implement:
  - `src/components/SpatialCanvas.tsx`: CSS `transform: translate3d(tx, ty, 0) scale(z)` viewport with synced dot-grid background, pointer drag (5px threshold so pan never clears anchor on click), wheel/trackpad zoom around cursor, smooth `Fit` framing respecting open right-side drawer and HUD margins, preserved group containers + collapsed group bars (`X of Y · N unrelated collapsed`), title-only compact nodes (status dot/pill, `shortLabel`, cross-plane depth pips, `0 tools` dashed coral border/micro-tag on unsolved zero-target problems, relation pills when cross-plane compacted), SVG edges + directional markers + hovered/anchored edge labels, and honest `0 linked` empty state with `View full <plane>` CTA.
  - `src/components/TopBar.tsx`, `src/components/LayerStack.tsx`, `src/components/ScopePill.tsx` (centered strictly inside the open stage area, never colliding with right-side drawer; includes `[Compact to connected]` toggle on same-plane anchor, breadcrumb trail + `← Back`, and `[× Clear]`), `src/components/ZoomLegendBar.tsx` (`-`, `100%`, `+`, `Fit` + plane-specific mini-legend).
  - `src/App.tsx`: wire closed-inspector landing, `anchorId` / `inspectedId` / `history` / `compactSamePlane` state machine, `urlState` sync (`replaceState` + `popstate`), `⌘K` / `/` / `Esc` shortcuts, and `Spotlight` lens dimming; remove `ConceptMapView.tsx`, `FaultLinesView.tsx`, `EcosystemView.tsx`, `NeighborhoodView.tsx`.
  - Update `package.json` `"check"` script to include `npm test`.
- **Success criteria:**
  - Zero TypeScript errors, all `node --test` unit tests pass, `validate:graph` & `validate:workflow` pass, and production Vite bundle builds cleanly without orphaned v0.1 view components.
  - All 6 interaction journeys (landing closed drawer, same-plane anchor + compact toggle, cross-plane compaction, 1-click inspect + `Focus map on this node` pivot + breadcrumb Back, `0 linked` empty state, `× Clear`/`Esc`/empty-canvas clear) work cleanly.
- **Verification:**
  - `npm run check`
- **Escalate if:** `Fit` framing or `ScopePill` positioning collides with HUD elements at `1280×800`, or pan/zoom gesture handling conflicts with browser navigation / trackpad behavior.

### T5 — Live Browser QA, Accessibility Audit, Fresh `reviewer` Pass & Closeout

- **Status:** Complete
- **Depends on:** T4
- **Objective:** Run full `/checkpoint`, inspect the running app in a real browser across desktop (`1440×900`, `1280×800`) and mobile (`390×844`) viewports (plus light mode), run a fresh `reviewer` pass against this plan and `git diff main...HEAD`, fix any Critical/Major findings (reproducing first), re-run final `/checkpoint`, and compress execution log into `## Completion summary` for owner merge review.
- **Success criteria:**
  - Zero runtime/console errors in browser QA; visual verification of dark canvas, frosted HUD, compact title-only cards, open-stage `ScopePill`, `⌘K` dialog, `Walled Gardens & Blocking` 0-link state, and `Trusting "Done"` / `Cognition` pivot flow.
  - `reviewer` verdict clean (all Critical/Major findings resolved and reproduced/verified).
  - Final `npm run check` passes with check records captured in `## Completion summary`.
- **Verification:**
  - `npm run typecheck && npm test && npm run validate:graph && npm run validate:workflow && npm run build` + live browser inspection log.
- **Escalate if:** Any Critical/Major finding requires changing a settled schema/UX contract or fails to reproduce cleanly.

The execution log lives beside this file, in `2026-12-11-dark-spatial-atlas-log.md` (see the plans README).

## Concurrency

T2 and T3 run concurrently after T1 commits the shared schema, grouping metadata, dependencies, and plan to `feat/dark-spatial-atlas`.

| Task | Concurrent with | Worker/session | Writes files? | Base ref | Isolation | Shared mutable resources | Integration |
|---|---|---|---:|---|---|---|---|
| T2 | T3 | Executor (`inherit`) | Yes | `feat/dark-spatial-atlas` (T1 commit) | Worktree | None (runs `npm ci` in worktree) | Merge to `feat/dark-spatial-atlas` |
| T3 | T2 | Executor (`inherit`) | Yes | `feat/dark-spatial-atlas` (T1 commit) | Worktree | None (runs `npm ci` in worktree) | Merge to `feat/dark-spatial-atlas` |

- **Reason:** T2 (pure TS compaction/layout/URL logic + Node tests) and T3 (Obsidian tokens, CSS, static modals/drawer) touch completely disjoint files and take ~equal implementation time, cutting critical-path wall time without merge risk.
- **Isolation:** Each worker gets an isolated `git worktree` branched from T1's commit; Lead holds main checkout clean until merging both into `feat/dark-spatial-atlas`.
- **Base ref:** Exact commit created at completion of T1 on `feat/dark-spatial-atlas` (recorded in `-log.md` before dispatching T2/T3).
- **Tracked inputs available:** Yes — T1 commits `src/graph/schema.ts`, `package.json`, and `tsconfig.node.json` first; each worktree runs `npm ci` to provision `node_modules/`.
- **Shared resources:** None (`npm run dev` on port `5173` and live browser QA are reserved exclusively for Lead in T5 after T4 integrates).
- **Output ownership:**
  - T2 owns: `src/graph/queries.ts`, `src/graph/compaction.ts`, `src/graph/urlState.ts`, `src/graph/layout.ts`, `tests/*.test.ts`.
  - T3 owns: `index.html`, `src/main.tsx`, `src/styles/tokens.css`, `src/styles/app.css`, `src/components/ThemeToggle.tsx`, `src/components/LegendDialog.tsx`, `src/components/CommandPalette.tsx`, `src/components/NodeInspector.tsx`.
- **Integration method:** Merge T2 and T3 branches sequentially into `feat/dark-spatial-atlas`, run `npm run typecheck && npm test && npm run build`, then dispatch T4 against the integrated commit.

## Completion summary

- **Delivered:** Rebuilt `agentic-map` v0.2 on branch `feat/dark-spatial-atlas` (ready for owner review & merge into `main`): dark-first Obsidian 3-plane Spatial Atlas (`01 · Foundations`, `02 · Problems`, `03 · Ecosystem`), explicit `problemGroup`/`ecosystemGroup` schema contract + validator enforcement, pure compaction/URL/layout/corridor-routing engine (`src/graph/*`) with 18 native Node unit tests, custom pan/zoom `SpatialCanvas` with preserved & collapsed group bars, minimal floating HUD (`TopBar`, `LayerStack`, `ScopePill`, `ZoomLegendBar`), `⌘K` native `<dialog>` `CommandPalette`, floating frosted `NodeInspector` with `Relation to <anchor>` and `Focus map on this node` pivot, bundled variable `Inter` + `JetBrains Mono` fonts, and updated decisions record (`docs/decisions.md` & `docs/decisions/architecture.md`) and `AGENTS.md`.
- **Deviations from the approved plan:**
  - Wrapped `TopBar` and `ScopePill` in a `pointer-events: none` `.atlas-top-stack` flex wrapper instead of fixed top pixel offsets to prevent HUD overlap at narrow desktop widths.
  - Lowered `MIN_SCALE` in `computeFitTransform` and `SpatialCanvas` from `0.45` to `0.25` after mobile browser QA showed `0.45` clipped the 5-column Foundations plane horizontally at `390×844`.
- **Follow-ups:** Expand graph content past 35 nodes as editorial research grows; add semantic zoom / regional cluster collapse when any single plane passes ~40–50 nodes.
- **Review:** Independent `reviewer` (`CHANGES_REQUIRED`) surfaced 4 Major findings and 7 Minor items, and live browser QA caught a `CommandPalette` `Enter`-key focus-return reopen bug plus mobile HUD overlap/min-zoom clipping. All Critical/Major findings and Minor polish items were reproduced, fixed, and re-verified:
  - Collapsed group bars (`layoutPlane` + `SpatialCanvas` + `tests/layout.test.ts` invariant assertions)
  - `CommandPalette` `Enter` close fix + `LegendDialog` → `⌘K` focus transfer fix (verified live)
  - Mobile `390×844` bottom HUD clearance (`12.73px` gap, zero truncation) and `25%` fit zoom showing all 5 Foundations columns (verified live)
  - `computeFitTransform` translation-bounds test assertions across `1440×900`, `1280×800` (with open drawer), and `390×844`
  - Minor polish: `NodeInspector` unambiguous relation subject, StrictMode-pure `handleAnchorBack`, `routeEdges` Case 2 horizontal clearance guard, `?compact=1` orphan guard, narrow-desktop TopBar single-row tightening, hover contrast >= 4.5:1, ARIA polish, memoized per-node metrics, `AGENTS.md` update, and `package.json` bump to `0.2.0`.
- **Checks:**
  ```text
  $ npm run typecheck
  exit 0
  > tsc -b --noEmit

  $ npm test
  exit 0
  # tests 18 | suites 4 | pass 18 | fail 0

  $ npm run validate:graph
  exit 0
  Graph check: 35 nodes (12 concepts, 11 problems, 12 entities), 61 edges.
  Graph validation PASSED.

  $ npm run validate:workflow
  exit 0
  workflow check: all passed

  $ npm run build
  exit 0
  ✓ 1651 modules transformed.
  dist/assets/index-PVzX7M-f.css  50.65 kB │ gzip: 11.17 kB
  dist/assets/index-IQnK1S6V.js  337.34 kB │ gzip: 105.37 kB

  Live check: http://localhost:5174/ inspected in real browser across 1440×900, 1280×800 (Dark + Light), and 390×844 — 0 console errors, 0 failed network requests, all 6 interaction flows and 4 fix re-verifications PASSED.
  ```
- **Missed by:** n/a
