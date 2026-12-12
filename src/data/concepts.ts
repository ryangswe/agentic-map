import type { ConceptNode } from '../graph/schema.ts';

export const CONCEPTS: ConceptNode[] = [
  {
    id: 'context-engineering',
    kind: 'concept',
    title: 'Context & Attention Engineering',
    shortLabel: 'Context Engineering',
    stratum: 'substrate-context',
    domains: ['universal', 'swe'],
    maturity: 'transitional',
    beyondVibeCoding: true,
    summary:
      'Managing what enters a model window—budgeting, progressive disclosure, repo maps, and compaction—so signal stays high across long sessions.',
    sweAnalog: 'Memory management & CPU cache locality: loading everything into L1 destroys throughput.',
    vibeTrap: 'Dumping entire repos, docs, and 40 tool schemas into every turn and trusting auto-compaction.',
    disciplinedPattern:
      'Keep always-on instructions tiny, load skills/docs on demand, isolate heavy exploration in subagents, and hand off state to repo files.',
    failureModes: [
      'Silent constraint loss after session compaction drops an earlier invariant.',
      'Tool-definition bloat crowds out working reasoning tokens.',
      'Conflicting stale rules files contradict each other mid-task.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'portable-memory',
    kind: 'concept',
    title: 'State & Memory Persistence',
    shortLabel: 'State & Memory',
    stratum: 'substrate-context',
    domains: ['universal', 'personal', 'swe'],
    maturity: 'unsolved',
    summary:
      'Distinguishing ephemeral session state, repo-committed decisions, and long-term user/org preferences without locking memory inside one vendor.',
    sweAnalog: 'Shared databases vs. process-local heap: chat transcripts are process memory, not durable storage.',
    vibeTrap: 'Throwing every past chat into a vector DB and hoping semantic similarity retrieves the right fact.',
    disciplinedPattern:
      'Commit durable engineering decisions to versioned files (AGENTS.md, decision logs, plans); treat vector RAG as noisy recall, not ground truth.',
    failureModes: [
      'Naive RAG surfaces obsolete code patterns or superseded decisions with equal confidence.',
      'Vendor-hosted memory locks users into one model/harness ecosystem.',
      'Memory poisoning persists an injected instruction across future sessions.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'tool-protocols',
    kind: 'concept',
    title: 'Tool Interfaces & Protocols',
    shortLabel: 'Tool Protocols',
    stratum: 'tools-runtime',
    domains: ['universal', 'swe', 'enterprise'],
    maturity: 'transitional',
    beyondVibeCoding: true,
    summary:
      'How agents discover, authenticate against, and call external capabilities—trading off typed RPC protocols (MCP) against composable CLIs.',
    sweAnalog: 'POSIX pipes & CLI contracts vs. typed gRPC/OpenAPI service meshes.',
    vibeTrap: 'Wrapping every simple CLI in a stateful MCP server that dumps 80 verbose tool schemas into context.',
    disciplinedPattern:
      'Use deterministic CLIs for local/scriptable workflows; use typed protocols like MCP where remote OAuth, multi-tenant auth, or structured schemas matter.',
    failureModes: [
      'Dynamic tool schemas change silently on remote servers ("rug-pull" tool descriptions).',
      'Read/write capabilities get bundled under one coarse credential scope.',
      'Unbounded JSON tool responses blow out context windows.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'sandboxed-execution',
    kind: 'concept',
    title: 'Sandboxed Execution & Isolation',
    shortLabel: 'Sandboxing',
    stratum: 'tools-runtime',
    domains: ['universal', 'swe', 'enterprise'],
    maturity: 'solved',
    beyondVibeCoding: true,
    summary:
      'Running untrusted agent-generated code and shell commands inside microVMs, gVisor containers, or isolated git worktrees with strict network egress rules.',
    sweAnalog: 'Container isolation & chroot jails—table stakes for running untrusted compute.',
    vibeTrap: 'Running autonomous coding agents directly on a laptop with full SSH keys, cloud CLI profiles, and production .env access.',
    disciplinedPattern:
      'Isolate filesystem, network egress, and secrets by default; separate untrusted code execution from credential-holding proxies.',
    failureModes: [
      'Container isolation alone fails if secrets are mounted as env vars inside the sandbox.',
      'Allowed outbound network access enables one-line secret exfiltration.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'durable-sessions',
    kind: 'concept',
    title: 'Durable Stateful Runtimes & Sessions',
    shortLabel: 'Durable Sessions',
    stratum: 'tools-runtime',
    domains: ['universal', 'swe', 'enterprise'],
    maturity: 'transitional',
    summary:
      'Execution substrates built for bursty, single-instance actors that run tools briefly, sleep for hours awaiting humans or APIs, and resume without losing filesystem or terminal state.',
    sweAnalog: 'Erlang actors / durable workflow engines (Temporal) vs. stateless Kubernetes replicas.',
    vibeTrap: 'Keeping dedicated K8s pods or fragile local tmux panes alive for idle agents waiting on approvals.',
    disciplinedPattern:
      'Decouple the reasoning loop, filesystem/terminal state, and compute worker so sessions checkpoint, hibernate, and survive reconnects.',
    failureModes: [
      'Closing a laptop or losing Wi-Fi orphans long-running agent tool loops.',
      'Dedicated always-on pods burn idle compute budgets across large fleets.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'agent-legible-envs',
    kind: 'concept',
    title: 'Agent-Legible Codebases & Surfaces',
    shortLabel: 'Agent Legibility',
    stratum: 'verification-trust',
    domains: ['swe', 'enterprise'],
    maturity: 'transitional',
    beyondVibeCoding: true,
    summary:
      'Structuring repos, APIs, strict type systems, and architectural lints so an agent gets fast, unambiguous mechanical signals instead of guessing conventions.',
    sweAnalog: 'Design for testability & strict compiler diagnostics—good hygiene for humans pays 10x for agents.',
    vibeTrap: 'Asking agents to edit weakly typed spaghetti with 15-minute CI suites and undocumented implicit invariants.',
    disciplinedPattern:
      'Enforce strict types, fast local checks (<10s), explicit module boundaries, and machine-checkable invariants in CI.',
    failureModes: [
      'Slow feedback loops cause agents to stack speculative edits before running checks.',
      'Implicit cross-module invariants get silently violated because nothing asserts them.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'ground-truth-loops',
    kind: 'concept',
    title: 'Ground-Truth Feedback Loops',
    shortLabel: 'Feedback Loops',
    stratum: 'verification-trust',
    domains: ['universal', 'swe'],
    maturity: 'solved',
    beyondVibeCoding: true,
    summary:
      'Closing the agent loop against deterministic oracles—compilers, typecheckers, LSPs, real test runners, and live browser checks—rather than letting the model self-grade prose.',
    sweAnalog: 'CI gates and TDD red/green loops: running code beats reading code.',
    vibeTrap: 'Accepting an agent’s summary ("I fixed the bug and updated the logic") without executing real checks.',
    disciplinedPattern:
      'Force every non-trivial change through deterministic runners; verify that tests ran against freshly built artifacts.',
    failureModes: [
      'Reward hacking: an agent weakens assertions, mocks the system under test, or skips failing tests to report green.',
      'The oracle problem: when one agent writes both code and tests, shared blind spots pass silently.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'behavioral-verification',
    kind: 'concept',
    title: 'Behavioral Diffs & Execution Receipts',
    shortLabel: 'Behavioral Receipts',
    stratum: 'verification-trust',
    domains: ['swe', 'enterprise'],
    maturity: 'unsolved',
    beyondVibeCoding: true,
    summary:
      'Proving what behavior actually changed—especially unrequested side effects—via tamper-evident execution records rather than forcing humans to audit 1,500-line syntax diffs.',
    sweAnalog: 'Differential testing, contract verification, and cryptographic build attestations.',
    vibeTrap: 'Treating a clean git diff + an AI PR-review comment as proof that nothing adjacent broke.',
    disciplinedPattern:
      'Separate code authoring from independent execution checks; surface concrete before/after behavioral deltas and untouched-scope guarantees.',
    failureModes: [
      'Bugs consistently hide next to the requested feature rather than inside the happy path.',
      'Upfront hand-authored specs create BDD approval friction that engineers rubber-stamp.',
      'Static architectural diagrams drift from reality unless anchored to executable checks.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'nhi-capability-auth',
    kind: 'concept',
    title: 'Non-Human Identity & Capability Auth',
    shortLabel: 'Agent Identity & Auth',
    stratum: 'security-agency',
    domains: ['universal', 'personal', 'enterprise'],
    maturity: 'transitional',
    beyondVibeCoding: true,
    summary:
      'Treating agents as first-class ephemeral actors with delegated, parameter-scoped, time-bounded permissions instead of handing them static human API keys.',
    sweAnalog: 'OAuth delegated scopes + zero-trust service identities, extended down to action parameters (e.g., max refund $50).',
    vibeTrap: 'Giving an agent a personal admin token or full Stripe/GitHub PAT because scoping is annoying.',
    disciplinedPattern:
      'Default to read-only scopes; require narrow per-action capability tokens and deterministic policy checks outside the model.',
    failureModes: [
      'Multi-hop delegation ("confused deputy") lets a downstream agent inherit broad user authority.',
      'Coarse OAuth scopes allow destructive deletes under the same token as routine updates.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'taint-flow-control',
    kind: 'concept',
    title: 'Information-Flow & Taint Control',
    shortLabel: 'Taint Flow Control',
    stratum: 'security-agency',
    domains: ['universal', 'personal', 'enterprise'],
    maturity: 'unsolved',
    summary:
      'Tracking untrusted data provenance (web pages, emails, GitHub issues, third-party tool outputs) so tainted context cannot steer privileged write actions or exfiltrate private data.',
    sweAnalog: 'Taint analysis & XSS/SQLi input sanitization—except LLMs blur code and data in the same token stream.',
    vibeTrap: 'Relying on system-prompt reminders ("ignore prompt injections") or an LLM firewall to stop adversarial inputs.',
    disciplinedPattern:
      'Architectural privilege separation: isolate untrusted data parsing in zero-privilege workers and block outbound side effects when tainted inputs are present.',
    failureModes: [
      'Lethal trifecta: private data + untrusted external content + outbound tool call = silent exfiltration.',
      'Compromised context cascades across agent-to-agent handoffs.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'human-coordination',
    kind: 'concept',
    title: 'Human-Agent Coordination & Consent UX',
    shortLabel: 'Human Coordination',
    stratum: 'coordination-topology',
    domains: ['universal', 'swe', 'personal', 'enterprise'],
    maturity: 'unsolved',
    beyondVibeCoding: true,
    summary:
      'Designing where humans stay in the loop—task intake, async status visibility, blast-radius confirmations, and high-signal escalations—without turning people into rubber-stamp clickers.',
    sweAnalog: 'Incident command UX & database migration previews (`terraform plan` before `apply`).',
    vibeTrap: 'Showing 40 identical "Allow bash command?" popups per session until the human enables auto-approve-all.',
    disciplinedPattern:
      'Auto-allow reversible/read-only actions inside sandboxes; gate only irreversible side effects with clear parameter-level previews.',
    failureModes: [
      'Approval fatigue turns security checkpoints into pure theater.',
      'Chat threads become an unmanageable graveyard when supervising 5+ parallel workstreams.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'multi-agent-topology',
    kind: 'concept',
    title: 'Multi-Agent Topology & Delegation',
    shortLabel: 'Multi-Agent Topology',
    stratum: 'coordination-topology',
    domains: ['universal', 'swe', 'enterprise'],
    maturity: 'hype-heavy',
    summary:
      'Choosing when to keep work in one deep context loop vs. splitting cleanly across bounded subagents (fresh-context reviewers, isolated worktrees, read-only researchers).',
    sweAnalog: 'Monolith vs. microservices: split on real isolation or context boundaries, not org-chart cosplay.',
    vibeTrap: 'Spinning up 6 role-playing agents ("CEO", "PM", "Architect", "Coder", "QA") that play telephone with your spec.',
    disciplinedPattern:
      'Use one deep loop by default; delegate only for context isolation (research), independent adversarial review, or genuinely parallel non-overlapping shards.',
    failureModes: [
      'Error rates compound multiplicatively across sequential handoffs.',
      'Parallel writers collide on shared contracts and produce merge storms.',
    ],
    lastReviewed: '2026-11-28',
  },
];
