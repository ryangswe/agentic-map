import type { EntityNode } from '../graph/schema.ts';

export const ENTITIES: EntityNode[] = [
  {
    id: 'mcp',
    kind: 'entity',
    ecosystemGroup: 'runtimes-protocols',
    entityType: 'protocol',
    title: 'Model Context Protocol (MCP)',
    shortLabel: 'MCP',
    stratum: 'tools-runtime',
    domains: ['universal', 'swe', 'personal', 'enterprise'],
    marketStatus: 'protocol',
    summary:
      'De-facto open protocol for connecting AI harnesses to external tools, data sources, and enterprise SaaS servers over standardized schemas.',
    whatItIs:
      'Client-server JSON-RPC specification enabling any compliant agent host to discover and invoke remote or local tools.',
    marketReality:
      'Won broad ecosystem adoption across labs, IDEs, and SaaS vendors (Stripe, Linear, GitHub)—though local devs often still prefer plain CLIs for lower context overhead.',
    tradeoffs: [
      'Loading dozens of MCP servers bloats context windows with tool schemas.',
      'Security, fine-grained auth, and rug-pull protection remain bolt-on work in progress.',
    ],
    url: 'https://modelcontextprotocol.io',
    lastReviewed: '2026-11-28',
  },
  {
    id: 'superlogical-rex',
    kind: 'entity',
    ecosystemGroup: 'runtimes-protocols',
    entityType: 'company',
    title: 'Superlogical (Rex)',
    shortLabel: 'Superlogical / Rex',
    stratum: 'tools-runtime',
    domains: ['swe'],
    marketStatus: 'early',
    summary:
      'Mitchell Hashimoto’s infra startup building Rex—a durable terminal/session multiplexer designed for supervising long-running local and remote coding agents across devices.',
    whatItIs:
      'Server-backed native terminal (built on Libghostty) separating session lifetimes from UI windows, with a scriptable CLI and agent status protocol (idle, working, waiting for approval).',
    marketReality:
      'Early seed-stage infra bet with strong systems pedigree. Notice how it spans runtimes, CLI UX, and supervision rather than fitting one narrow "AI tool" box.',
    tradeoffs: [
      'Terminal-first workflow fits power developers; does not directly solve code verification or non-SWE white-collar agents.',
      'Still early in ecosystem adoption across non-terminal IDE/web harnesses.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'cognition-devin',
    kind: 'entity',
    ecosystemGroup: 'harnesses-workflows',
    entityType: 'company',
    title: 'Cognition (Devin / Windsurf)',
    shortLabel: 'Cognition / Devin',
    stratum: 'coordination-topology',
    domains: ['swe'],
    marketStatus: 'consolidated',
    summary:
      'Vertically integrated autonomous coding agent + IDE suite combining cloud sandboxes, async task execution, and interactive editor workflows.',
    whatItIs:
      'Full-stack coding agent platform uniting background asynchronous software engineering runs with in-editor workflows (following the Windsurf acquisition).',
    marketReality:
      'Heavy consolidation tier competing directly with frontier labs (Claude Code, Codex) and GitHub Copilot. High compute burn and rapid bundling pressure.',
    tradeoffs: [
      'Solves async task delegation while simultaneously amplifying PR review volume and the "trusting done" bottleneck.',
      'Tight vertical integration increases vendor lock-in compared to composable CLI harnesses.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'linear',
    kind: 'entity',
    ecosystemGroup: 'harnesses-workflows',
    entityType: 'company',
    title: 'Linear',
    shortLabel: 'Linear',
    stratum: 'coordination-topology',
    domains: ['swe', 'enterprise'],
    marketStatus: 'adjacent',
    summary:
      'Pre-AI issue tracking and project coordination surface increasingly used as an intake queue and status hub for coding agents via MCP and webhooks.',
    whatItIs:
      'High-craft software project tracker—included intentionally to show that not every key ecosystem player is an "AI startup" or maps cleanly to a single AI problem.',
    marketReality:
      'Strong incumbent system-of-record moat for engineering workflow state; agents plug into Linear rather than replacing it.',
    tradeoffs: [
      'Ticket-based workflows remain a pre-agentic abstraction when 50 micro-tasks execute per hour.',
      'Does not verify whether an agent’s PR actually honors behavioral intent.',
    ],
    url: 'https://linear.app',
    lastReviewed: '2026-11-28',
  },
  {
    id: 'claude-code',
    kind: 'entity',
    ecosystemGroup: 'harnesses-workflows',
    entityType: 'tool',
    title: 'Claude Code',
    shortLabel: 'Claude Code',
    stratum: 'substrate-context',
    domains: ['swe', 'universal'],
    marketStatus: 'bundled',
    summary:
      'Anthropic’s first-party terminal coding harness pairing frontier reasoning loops with local shell tools, skills, hooks, worktrees, and subagents.',
    whatItIs:
      'Flagship lab-owned agent harness demonstrating how a tight, well-tooled single loop (with selective subagent delegation) outperforms bloated orchestration frameworks.',
    marketReality:
      'Exemplifies lab vertical integration: frontier labs are eating generic wrapper IDEs and orchestration libraries from below.',
    tradeoffs: [
      'Session state, hooks, and `.claude/` conventions remain Anthropic-centric.',
      'High output velocity still leaves verification and unrequested side-effect checks on the developer.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'agent-substrate',
    kind: 'entity',
    ecosystemGroup: 'runtimes-protocols',
    entityType: 'oss-project',
    title: 'Google Agent Substrate',
    shortLabel: 'Agent Substrate',
    stratum: 'tools-runtime',
    domains: ['universal', 'enterprise'],
    marketStatus: 'protocol',
    summary:
      'Open-source (CNCF) stateful actor runtime for Kubernetes that multiplexes hundreds of bursty agent sessions onto small pod pools with sub-500ms checkpoint/resume and gVisor/Firecracker isolation.',
    whatItIs:
      'Cloud-native execution substrate built specifically for the idle-waiting economics and kernel isolation demands of enterprise agent fleets.',
    marketReality:
      'Hyperscaler/CNCF gravity in action: illustrates why building a standalone generic container runtime startup for agents faces brutal commoditization.',
    tradeoffs: [
      'Heavy Kubernetes operational footprint—overkill for solo devs or small teams.',
      'Solves compute/kernel isolation, not semantic authorization or prompt-injection taint.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'stripe-mcp',
    kind: 'entity',
    ecosystemGroup: 'identity-consent',
    entityType: 'tool',
    title: 'Stripe MCP & Agent API Keys',
    shortLabel: 'Stripe MCP',
    stratum: 'security-agency',
    domains: ['personal', 'enterprise'],
    marketStatus: 'bundled',
    summary:
      'First-party payment tool server combining OAuth human confirmation prompts with scoped Agent API Keys and threshold guardrails for money-moving actions.',
    whatItIs:
      'Early real-world reference pattern for parameter-aware human consent on high-blast-radius financial APIs.',
    marketReality:
      'High-value SaaS incumbents are shipping their own first-party agent guardrails—proving the need for granular consent, though each vendor builds its own siloed approval UX.',
    tradeoffs: [
      'Only covers Stripe; users running agents across 15 tools still lack one unified consent firewall.',
      'Giving agents write paths to real money sharply raises prompt-injection stakes.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'okta-agent-auth',
    kind: 'entity',
    ecosystemGroup: 'identity-consent',
    entityType: 'company',
    title: 'Okta / Auth0 Agent Identity',
    shortLabel: 'Okta / Auth0 Agents',
    stratum: 'security-agency',
    domains: ['enterprise'],
    marketStatus: 'bundled',
    summary:
      'Enterprise IAM incumbents extending SSO, OAuth token vaults, and cross-app delegation protocols to treat AI agents as auditable non-human identities.',
    whatItIs:
      'Identity and credential-brokering layer connecting enterprise directories to MCP servers and background agents.',
    marketReality:
      'Classic incumbent bundling: basic agent authentication and SSO are rapidly absorbed by existing IAM contracts.',
    tradeoffs: [
      'Strong at coarse identity & token issuance, much weaker at dynamic parameter-level consent UX and runtime data taint.',
      'Heavy enterprise procurement and integration surface.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'vantle',
    kind: 'entity',
    ecosystemGroup: 'verification-observability',
    entityType: 'oss-project',
    title: 'Vantle',
    shortLabel: 'Vantle',
    stratum: 'verification-trust',
    domains: ['swe'],
    marketStatus: 'early',
    summary:
      'Open-source pre-MVP experiment exploring tamper-evident execution receipts, unrequested behavioral delta checks, and code-anchored behavior maps for coding agents.',
    whatItIs:
      'Independent verification layer sitting underneath review bots—testing empirically what actually catches agent bugs vs. what creates review theater.',
    marketReality:
      'Very early solo OSS project; represents genuine whitespace because major coding tools optimize for generating diffs rather than proving behavioral invariants.',
    tradeoffs: [
      'Pre-MVP with manual trial workflows; empirical experiments already showed static charts and upfront rows miss real bugs without execution checks.',
      'Proving low-friction ROI across diverse production codebases remains an open challenge.',
    ],
    url: 'https://github.com/ryangswe/vantle',
    lastReviewed: '2026-11-28',
  },
  {
    id: 'langfuse',
    kind: 'entity',
    ecosystemGroup: 'verification-observability',
    entityType: 'tool',
    title: 'Langfuse (ClickHouse)',
    shortLabel: 'Langfuse',
    stratum: 'verification-trust',
    domains: ['universal', 'enterprise'],
    marketStatus: 'consolidated',
    summary:
      'Open-source LLM trace logging, prompt versioning, and evaluation platform—acquired by ClickHouse in early 2026 during the observability roll-up wave.',
    whatItIs:
      'Telemetry and eval backbone for inspecting production LLM calls, latency, token spend, and trajectory traces.',
    marketReality:
      'Poster child for category consolidation (alongside Dynatrace/Arize and Cisco/Galileo): passive trace dashboards got absorbed by data and APM incumbents.',
    tradeoffs: [
      'Passive post-hoc tracing tells you what broke after the fact; it does not enforce pre-execution policy or prove behavioral equivalence.',
    ],
    url: 'https://langfuse.com',
    lastReviewed: '2026-11-28',
  },
  {
    id: 'e2b-modal',
    kind: 'entity',
    ecosystemGroup: 'runtimes-protocols',
    entityType: 'company',
    title: 'E2B / Modal Sandboxes',
    shortLabel: 'E2B / Modal',
    stratum: 'tools-runtime',
    domains: ['swe', 'enterprise'],
    marketStatus: 'crowded',
    summary:
      'Developer-friendly hosted microVM and container sandboxes offering sub-second isolated environments for executing untrusted agent code.',
    whatItIs:
      'Managed cloud sandbox APIs favored by teams that want safe code execution without running Kubernetes or Firecracker fleets themselves.',
    marketReality:
      'Useful pragmatic primitive today, squeezed from below by CNCF/hyperscaler runtimes (Agent Substrate, Cloudflare) and from above by vertically integrated coding agents.',
    tradeoffs: [
      'Commoditizing infrastructure margins; differentiation must move up into state snapshotting, egress policy, and developer ergonomics.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'n8n',
    kind: 'entity',
    ecosystemGroup: 'harnesses-workflows',
    entityType: 'company',
    title: 'n8n',
    shortLabel: 'n8n',
    stratum: 'coordination-topology',
    domains: ['personal', 'enterprise'],
    marketStatus: 'adjacent',
    summary:
      'Self-hostable, fair-code visual workflow automation engine that bridges deterministic API integrations with selective LLM/agent steps.',
    whatItIs:
      'Hybrid deterministic-plus-probabilistic workflow substrate—proof that putting bounded AI steps inside explicit code/graph rails beats "let an autonomous swarm figure it out."',
    marketReality:
      'Carved out a durable multibillion-dollar position against Zapier via self-hosting, developer-friendly code nodes, and massive connector breadth.',
    tradeoffs: [
      'Best for structured recurring ops workflows; not designed for open-ended codebase engineering or dynamic desktop agency.',
    ],
    url: 'https://n8n.io',
    lastReviewed: '2026-11-28',
  },
  {
    id: 'a2a-protocol',
    kind: 'entity',
    ecosystemGroup: 'runtimes-protocols',
    entityType: 'protocol',
    title: 'Agent2Agent (A2A) Protocol',
    shortLabel: 'A2A Protocol',
    stratum: 'coordination-topology',
    domains: ['universal', 'enterprise'],
    marketStatus: 'early',
    summary:
      'Open cross-vendor specification (initiated by Google under Linux Foundation governance) for agent capability discovery ("Agent Cards") and async task handoffs across separate runtimes.',
    whatItIs:
      'HTTP/JSON-RPC interoperability protocol designed to complement MCP (agent-to-tool) by standardizing how opaque agents delegate long-running tasks to one another.',
    marketReality:
      'Broad enterprise vendor alignment on paper, though real cross-org multi-agent delegation remains early outside curated suites and still inherits multi-hop error compounding.',
    tradeoffs: [
      'Standardizes wire handoffs between agents, not semantic verification, taint isolation, or cross-vendor billing.',
      'Lowers friction for distributed multi-agent chains even when one bounded tool loop is far more reliable.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'cursor',
    kind: 'entity',
    ecosystemGroup: 'harnesses-workflows',
    entityType: 'tool',
    title: 'Cursor',
    shortLabel: 'Cursor',
    stratum: 'tools-runtime',
    domains: ['swe'],
    marketStatus: 'consolidated',
    summary:
      'AI-native code editor blending fast inline diffs, codebase indexing, scoped `.cursor/rules`, and asynchronous cloud agents—competing head-on with frontier lab harnesses.',
    whatItIs:
      'Category-defining VS Code fork combining tab prediction, multi-file interactive edits, MCP tooling, and background cloud runs inside one IDE.',
    marketReality:
      'Established market leader of the AI-IDE wave, now facing relentless margin and bundling pressure from frontier labs (Claude Code, Codex) and Cognition/Windsurf.',
    tradeoffs: [
      'Fast multi-file generation accelerates output while exposing unrequested side-effect risk and `.cursor/rules` bloat.',
      'Editor-centric conventions and session state create switching friction alongside CLI-first lab tools.',
    ],
    url: 'https://cursor.com',
    lastReviewed: '2026-12-12',
  },
  {
    id: 'openai-codex',
    kind: 'entity',
    ecosystemGroup: 'harnesses-workflows',
    entityType: 'tool',
    title: 'OpenAI Codex',
    shortLabel: 'OpenAI Codex',
    stratum: 'tools-runtime',
    domains: ['swe'],
    marketStatus: 'consolidated',
    summary:
      'OpenAI’s first-party coding harness pairing an open-source local CLI (`AGENTS.md` and skills) with cloud-sandboxed parallel tasks wired directly to GitHub PRs.',
    whatItIs:
      'Lab-owned coding suite combining isolated cloud microVM execution for async PR tasks with a terminal loop backed by frontier reasoning models.',
    marketReality:
      'Illustrates lab vertical integration alongside Claude Code: frontier model subscriptions increasingly bundle full coding harnesses directly.',
    tradeoffs: [
      'Parallel cloud delegation speeds prototyping while amplifying PR review bottlenecks and token consumption.',
      'Heavy multi-turn reasoning loops on large repos burn quota rapidly if checks loop.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'openhands',
    kind: 'entity',
    ecosystemGroup: 'harnesses-workflows',
    entityType: 'oss-project',
    title: 'OpenHands',
    shortLabel: 'OpenHands',
    stratum: 'tools-runtime',
    domains: ['swe'],
    marketStatus: 'crowded',
    summary:
      'Open-source coding agent platform (formerly OpenDevin) offering model-agnostic container sandboxing, CLI/cloud harnesses, and SWE benchmark tooling.',
    whatItIs:
      'Community-driven, bring-your-own-model alternative to closed lab harnesses built around an event-stream runtime with isolated shell and browser tools.',
    marketReality:
      'Leading open-source SWE agent baseline, operating in a crowded tier squeezed between bundled frontier-lab harnesses and VC-backed commercial suites.',
    tradeoffs: [
      'Avoids single-model vendor lock-in, but still relies on external CI and reviewers to catch behavioral regressions.',
      'Self-hosted multi-turn container loops require disciplined token and retry caps.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'temporal',
    kind: 'entity',
    ecosystemGroup: 'runtimes-protocols',
    entityType: 'oss-project',
    title: 'Temporal',
    shortLabel: 'Temporal',
    stratum: 'tools-runtime',
    domains: ['universal', 'enterprise'],
    marketStatus: 'consolidated',
    summary:
      'Battle-tested durable execution engine (event-sourced state, retries, timers, signals) widely adopted as the deterministic reliability spine beneath production enterprise agents.',
    whatItIs:
      'Pre-AI distributed workflow runtime that checkpoints long-running agent steps across crashes, multi-day waits, and human-approval signals without holding live pods.',
    marketReality:
      'Strongest proof that proven distributed systems infrastructure beats greenfield "agent orchestration frameworks" whenever workflows demand real SLAs.',
    tradeoffs: [
      'Deterministic workflow replay rules and cluster ops are overkill for quick local CLI prototyping.',
      'Guarantees step durability and retries, not LLM output accuracy or taint safety.',
    ],
    url: 'https://temporal.io',
    lastReviewed: '2026-12-12',
  },
  {
    id: 'browserbase-stagehand',
    kind: 'entity',
    ecosystemGroup: 'runtimes-protocols',
    entityType: 'company',
    title: 'Browserbase / Stagehand',
    shortLabel: 'Browserbase / Stagehand',
    stratum: 'tools-runtime',
    domains: ['personal', 'enterprise'],
    marketStatus: 'crowded',
    summary:
      'Managed headless cloud browser fleet (Browserbase) paired with Stagehand—an OSS SDK mixing deterministic Playwright steps with LLM DOM extraction and action caching.',
    whatItIs:
      'Hosted browser runtime + hybrid automation layer attempting to survive minor UI/DOM changes without paying full vision-loop latency on every action.',
    marketReality:
      'Prominent infrastructure layer for web-browsing agents, competing in a crowded browser-infra niche and structurally unable to defeat consumer walled-garden incentives.',
    tradeoffs: [
      'Mitigates minor selector drift and browser hosting pain, but cannot overcome ToS bans, CAPTCHAs, or commerce WAFs.',
      'Authenticated browser automation widens prompt-injection exposure to hostile third-party web pages.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'braintrust',
    kind: 'entity',
    ecosystemGroup: 'verification-observability',
    entityType: 'company',
    title: 'Braintrust',
    shortLabel: 'Braintrust',
    stratum: 'verification-trust',
    domains: ['universal', 'swe', 'enterprise'],
    marketStatus: 'crowded',
    summary:
      'AI evaluation, prompt experiment, and production logging platform built to turn live production failures into repeatable CI regression datasets and scorers.',
    whatItIs:
      'End-to-end eval and trace workbench helping teams validate prompt, scaffold, and model swaps against real trace slices before deployment.',
    marketReality:
      'Notable independent player in an observability category rapidly consolidating into data/APM incumbents (Langfuse/ClickHouse, Arize, Galileo).',
    tradeoffs: [
      'Excels at offline dataset regressions and scorer comparison; does not prove behavioral equivalence on arbitrary code PRs.',
      'LLM-judge scoring still introduces subtle bias and cost drift unless grounded in deterministic checks.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'letta-mem0',
    kind: 'entity',
    ecosystemGroup: 'runtimes-protocols',
    entityType: 'oss-project',
    title: 'Letta (MemGPT) / Mem0',
    shortLabel: 'Letta / Mem0',
    stratum: 'substrate-context',
    domains: ['universal', 'personal', 'enterprise'],
    marketStatus: 'early',
    summary:
      'Open-source external memory layers—Letta’s OS-inspired self-editing memory blocks and Mem0’s extracted user/session memory APIs—aiming to persist state beyond one chat.',
    whatItIs:
      'Dedicated memory middleware separating long-term user and agent state from ephemeral LLM context windows.',
    marketReality:
      'Active OSS/startup frontier, squeezed by lab-bundled native memory on consumer apps and plain version-controlled repo files in software engineering.',
    tradeoffs: [
      'Automatic memory extraction can accumulate stale assumptions without human-readable diffs or TTLs.',
      'Adds retrieval/extraction latency and vendor memory schemas compared to explicit plain files.',
    ],
    lastReviewed: '2026-12-12',
  },
];
