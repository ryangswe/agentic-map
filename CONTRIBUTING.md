# Contributing to Agentic Computing Map

Thank you for helping keep [agenticmap.dev](https://agenticmap.dev) sharp, grounded, and useful.

Most contributions fall into four buckets:
1. **Adding or sharpening a node** (a durable concept, concrete problem, or notable tool/protocol/company)
2. **Adding or correcting an edge** (a non-obvious relationship between nodes)
3. **Updating freshness (`lastReviewed`)** when a tool, protocol, or problem status materially changes
4. **Improving a guided tour or the spatial atlas UI**

## Editorial Standards (Read First)

This map exists to counter vendor-driven AI hype charts. Pull requests are reviewed against four rules:

- **Zero-hype voice:** Prefer concrete failure modes, traditional software-engineering analogs, and explicit maturity/market reality over marketing slogans.
- **Never force connections:** Add an edge only when clicking it teaches a reader something non-obvious. Economic or human-UX problems do not need fake technical edges.
- **Distinguish solving from exposing:** If a tool solves one bottleneck while creating or widening another (e.g., autonomous coding agents solving async execution while exposing review/verification bottlenecks), model both edges explicitly (`targets` and `exposes`).
- **Keep freshness honest:** Every node carries `lastReviewed: 'YYYY-MM-DD'`. Update that date **only** on nodes whose claims you actually re-verified.

## Where Things Live

- `src/graph/schema.ts` — Shared node, edge, plane, domain, stratum, and group contracts
- `src/graph/tourSchema.ts` — Guided tour and step schema
- `src/data/concepts.ts` — `01 · Foundations` durable primitives
- `src/data/problems.ts` — `02 · Problems` technical, UX, economic, and hype fault lines
- `src/data/entities.ts` — `03 · Ecosystem` tools, protocols, companies, and OSS projects
- `src/data/edges.ts` — Sparse typed edges connecting nodes across or within planes
- `src/data/tours.ts` — Guided storytelling tours validated against the graph

## Local Verification

Requires **Node.js 22+** (CI runs Node 24) and **Python 3**.

```bash
npm install
npm run check
```

`npm run check` runs:
- `npm run typecheck` — strict TypeScript check
- `npm test` — native Node unit tests (compaction, URL state, layout invariants)
- `npm run validate:graph` — deterministic graph & tour integrity check (duplicate IDs, dangling edges, semantic edge rules, `lastReviewed` format, tour node references, and `0 tools` whitespace reporting)
- `npm run validate:workflow` — repository workflow docs check (data-only PRs do not need any plan or decision-log changes)
- `npm run build` — production Vite build

## Pull Request Tips

- Open a quick issue using the **Propose a Node** or **Challenge a Claim** template if you want editorial alignment before writing a large batch of nodes.
- Keep PRs focused (e.g., 1–5 related nodes + edges, or a single focused UI/UX improvement).
- Include screenshots when changing visual layout, HUD controls, or dark/light styling.

## Licensing of Contributions

By submitting a pull request to this repository, you agree that:
- Source code contributions are licensed under the **MIT License** (`LICENSE`).
- Editorial content contributions under `src/data/` and `docs/` are licensed under **CC-BY-4.0** (`CONTENT-LICENSE`).
