# Agentic Computing Map

**Live site:** [agenticmap.dev](https://agenticmap.dev)

An opinionated, zero-hype interactive spatial atlas of the agentic computing landscape — modeled as a flat **typed property graph** (`concept`, `problem`, `entity` nodes + sparse typed edges) and rendered as a dark-first **3-plane interactive map**.

![Agentic Computing Map preview](public/og-card.png)

## Why This Exists

Most AI landscape maps mirror vendor market categories and go stale in weeks. This map separates layers that decay at different speeds:

- **01 · Foundations** — Durable architectural primitives arranged across five engineering strata (`Substrate`, `Runtime`, `Verification`, `Security`, `Coordination`).
- **02 · Problems** — Concrete technical, human/UX, and economic fault lines, including unsolved `0 tools` whitespace.
- **03 · Ecosystem** — Real tools, protocols, and companies stamped with market reality and explicit review dates (`lastReviewed`).

### Key UX & Modeling Ideas

- **Anchor-compacted cross-plane navigation:** Selecting any node updates live linked counts in `MAP LAYERS` and compacts other planes down to only the connected nodes inside their preserved groupings (with collapsed `0 of N` bars below) so the graph scales without cross-canvas spaghetti.
- **Never force connections:** Edges are added only when clicking them teaches something non-obvious. Economic/incentive problems (like walled gardens blocking personal agents) stand on their own without fake technical dependencies.
- **Distinguish solving from exposing:** Tools that solve one bottleneck while widening another (e.g., autonomous coding agents solving async execution while exposing review/verification gaps) carry explicit `targets` and `exposes` edges.
- **Guided Tours & Presenter Mode:** Graph-validated cross-plane walkthroughs (`?tour=verification-wall&step=2`) with eased camera framing, clickable step bars (`←`/`→`), and distraction-free 16:9 **Presenter Mode** (`P`, with `F`/`+`/`-`/`0` camera hotkeys) for demos and YouTube breakdowns.
- **Semantic Zoom & Whitespace Lens:** Zooming below `55%` shifts cards into a high-legibility Overview LOD, group headers collapse/expand directly on canvas, and the Problems plane includes a one-click `0 tools` whitespace lens (`?whitespace=1`).
- **URL-addressable & keyboard-first:** Share exact states (`?plane=problems&anchor=cognition-devin&inspect=trusting-done` or `?tour=verification-wall`), jump anywhere with `⌘K` / `/`, switch planes with `1`/`2`/`3`, and press `Esc` to unwind scope.

## Local Development

Requires **Node.js 22+** (Node 24 in CI) and **Python 3** (for workflow checks).

```bash
npm install
npm run dev
```

### Verification Commands

```bash
npm run typecheck          # TypeScript strict check
npm test                   # Native Node unit tests (compaction, URL state, layout invariants)
npm run validate:graph     # Zero-AI graph integrity & whitespace checker
npm run validate:workflow  # Repo workflow & decisions record checker
npm run build              # Production Vite bundle -> dist/
npm run check              # Full checkpoint (all of the above)
```

## Project Layout

- `src/graph/schema.ts` & `src/graph/tourSchema.ts` — Shared graph & guided-tour contracts (`GraphNode`, `GraphEdge`, `Tour`, `TourStep`, `PlaneId`, `DomainId`, group IDs, status enums)
- `src/graph/` — Pure traversal, anchor compaction, URL state, and deterministic layout/corridor edge routing (`queries.ts`, `compaction.ts`, `urlState.ts`, `layout.ts`)
- `src/data/` — Curated graph content and guided tours (`concepts.ts`, `problems.ts`, `entities.ts`, `edges.ts`, `tours.ts`)
- `src/components/` — Custom pan/zoom `SpatialCanvas` (with Semantic Zoom LOD, eased camera, and manual group collapse), floating HUD (`TopBar`, `LayerStack`, `ScopePill`, `ZoomLegendBar`, `TourRail`), `TourPickerDialog`, `NodeInspector`, `CommandPalette`, `LegendDialog`, and `ThemeToggle`
- `scripts/validate-graph.ts` — Deterministic graph validator (duplicate IDs, dangling edges, semantic edge endpoint rules, group IDs, `lastReviewed` format)
- `tests/` — Native `node --test` suites verifying compaction, URL migration, and zero-overlap geometry invariants across all planes and anchor states

## Deploying (Cloudflare Workers Static Assets)

`agentic-map` is a 100% static Vite SPA with zero backend dependencies, query-parameter URL routing (`?plane=...`), and a root [`wrangler.jsonc`](wrangler.jsonc) configured for Cloudflare Workers Static Assets:

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Node version:** `24` (or `22+`)
- **Static assets output:** `dist` (`not_found_handling: "single-page-application"`)

Connect the repository under **Workers & Pages → `agentic-map` → Settings → Build** to enable automatic deployments on pushes to `main` and 1-click rebuilds.

## Contributing

Pull requests proposing new nodes, sharper failure modes, updated market status, guided tours, or missing edges are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for the editorial rubric and schema guide. Before opening a PR:

1. Keep the voice concrete and zero-hype (prefer failure modes and SWE analogs over marketing copy).
2. Update `lastReviewed` (`YYYY-MM-DD`) only for nodes you actually re-verified.
3. Run `npm run check` and confirm all checks pass.

## License

- **Code** (`src/` outside `src/data/`, `scripts/`, `tests/`, config): [MIT License](LICENSE).
- **Editorial content** (`src/data/` graph prose, taxonomy, guided tours, and `docs/`): [Creative Commons Attribution 4.0 International (CC-BY-4.0)](CONTENT-LICENSE). When quoting or remixing the map's taxonomy or writeups, please credit [agenticmap.dev](https://agenticmap.dev).
