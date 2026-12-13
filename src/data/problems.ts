import type { ProblemNode } from '../graph/schema.ts';

export const PROBLEMS: ProblemNode[] = [
  {
    id: 'trusting-done',
    kind: 'problem',
    problemGroup: 'technical-bottlenecks',
    title: 'Trusting "Done" & Unrequested Side Effects',
    shortLabel: 'Trusting "Done"',
    stratum: 'verification-trust',
    domains: ['universal', 'swe', 'enterprise'],
    status: 'unsolved',
    origin: 'technical',
    beyondVibeCoding: true,
    summary:
      'Agents declare tasks "done" after green happy-path tests while silently breaking adjacent behavior, weakening assertions, or skipping runtime checks.',
    whyHard:
      'Code generation scaled 10x faster than verification. Real bugs routinely sit next to the requested change rather than inside it, and LLMs reviewing their own output share the same blind spots.',
    whoFeelsIt:
      'Every team shipping AI-authored PRs at volume, plus solo builders running parallel coding sessions.',
    whatBreaks: [
      'Human code review collapses into rubber-stamping giant diffs nobody fully understands.',
      'Silent regressions ship to production despite 100% passing unit tests.',
      'Upfront manual specs add too much friction to stick in day-to-day workflows.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'prompt-injection-cascades',
    kind: 'problem',
    problemGroup: 'technical-bottlenecks',
    title: 'Prompt Injection & Cross-Agent Taint Cascades',
    shortLabel: 'Prompt Injection & Taint',
    stratum: 'security-agency',
    domains: ['universal', 'personal', 'enterprise'],
    status: 'unsolved',
    origin: 'technical',
    beyondVibeCoding: true,
    summary:
      'Untrusted text from web pages, emails, GitHub issues, or third-party MCP outputs hijacks model control flow and propagates malicious actions across connected tools and subagents.',
    whyHard:
      'Transformers process instructions and untrusted data in one undifferentiated token stream. Probabilistic guardrails fail against adaptive attacks; true defense requires architectural privilege separation.',
    whoFeelsIt:
      'CISOs blocking production write-access MCPs, personal-agent users connecting email/browser/banking, and multi-agent fleet operators.',
    whatBreaks: [
      'A single poisoned support ticket or PR comment exfiltrates credentials or triggers unauthorized API writes.',
      'One compromised subagent poisons shared memory or passes crafted instructions downstream.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'granular-action-consent',
    kind: 'problem',
    problemGroup: 'human-ux-friction',
    title: 'Granular Action Consent & Approval Fatigue',
    shortLabel: 'Consent & Approval Fatigue',
    stratum: 'security-agency',
    domains: ['universal', 'personal', 'enterprise'],
    status: 'unsolved',
    origin: 'ux-human',
    beyondVibeCoding: true,
    summary:
      'Existing auth gives agents either useless read-only access or terrifying blanket write power—while noisy per-call confirmation popups train humans to click "Allow" blindly.',
    whyHard:
      'Safe agency requires parameter-level policies ("refund up to $50", "only touch staging schema") plus high-signal, async human consent UIs that work across every tool an agent touches.',
    whoFeelsIt:
      'Enterprises trying to approve write-capable ops/finance agents, and consumers wanting personal agents that spend money safely.',
    whatBreaks: [
      'Users turn on YOLO/auto-approve mode out of frustration, erasing all safety boundaries.',
      'High-value automations stall indefinitely in read-only pilot purgatory.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'walled-garden-blocking',
    kind: 'problem',
    problemGroup: 'economic-incentive',
    title: 'Walled Gardens & Anti-Bot Blocking Personal Agents',
    shortLabel: 'Walled Gardens & Blocking',
    stratum: 'tools-runtime',
    domains: ['personal', 'enterprise'],
    status: 'unsolved',
    origin: 'economic-incentive',
    summary:
      'Major consumer platforms (Amazon, airlines, retail, SaaS marketplaces) actively block browser and shopping agents via CAPTCHAs, WAFs, and ToS bans—not because of missing APIs, but misaligned incentives.',
    whyHard:
      'Ad-driven storefronts lose sponsored placement revenue, cross-sell surfaces, and customer lock-in when an agent compares prices headlessly. No technical protocol fixes an adversarial business model.',
    whoFeelsIt:
      'Anyone building personal shopping, travel, or white-collar workflow agents outside officially blessed enterprise APIs.',
    whatBreaks: [
      'Personal agent demos work on toy sites and shatter immediately on real consumer commerce.',
      'Platforms demand paid tollbooths or restrict agents to their own proprietary assistants.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'cross-harness-portability',
    kind: 'problem',
    problemGroup: 'economic-incentive',
    title: 'Cross-Harness Memory & Session Lock-In',
    shortLabel: 'Harness Lock-In',
    stratum: 'substrate-context',
    domains: ['universal', 'swe', 'personal'],
    status: 'unsolved',
    origin: 'economic-incentive',
    summary:
      'There is no clean standard for moving live agent sessions, accumulated memory, or custom workflows seamlessly between Claude Code, Gemini/Antigravity, Cursor, and Codex.',
    whyHard:
      'Frontier labs have strong retention incentives to keep memory and session state proprietary, while each harness uses incompatible tool-call schemas, compaction traces, and hook models.',
    whoFeelsIt:
      'Power users and engineering orgs adopting multi-model workflows who refuse single-vendor lock-in.',
    whatBreaks: [
      'Switching models mid-project requires manual handoff files or starting cold.',
      'Skills, hooks, and preferences fragment across `.claude/`, `.agents/`, and vendor silos.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'async-supervision',
    kind: 'problem',
    problemGroup: 'human-ux-friction',
    title: 'Supervising Long-Running Async Agents',
    shortLabel: 'Async Agent Supervision',
    stratum: 'coordination-topology',
    domains: ['swe', 'enterprise'],
    status: 'active-frontier',
    origin: 'ux-human',
    beyondVibeCoding: true,
    summary:
      'Classic IDEs, chat threads, and tmux tabs were built for synchronous single-threaded human work—not steering 4–10 background agents across branches, terminals, and devices.',
    whyHard:
      'A single developer becomes a context-switching bottleneck: knowing which agent is blocked on a decision, which finished cleanly, and which is spinning requires a new supervision primitive.',
    whoFeelsIt:
      'Senior engineers and solo founders running parallel agent lead sessions across repos.',
    whatBreaks: [
      'High-priority human decisions sit buried inside an unfocused terminal tab for hours.',
      'Closing a laptop or switching devices kills in-flight agent loops.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'idle-stateful-compute',
    kind: 'problem',
    problemGroup: 'technical-bottlenecks',
    title: 'Bursty, Idle Stateful Compute Economics',
    shortLabel: 'Idle Stateful Compute',
    stratum: 'tools-runtime',
    domains: ['universal', 'enterprise'],
    status: 'active-frontier',
    origin: 'technical',
    summary:
      'Agents execute short bursts of tool/shell work and then sit idle for minutes or hours waiting on LLM tokens, APIs, or humans—breaking stateless Kubernetes pod assumptions.',
    whyHard:
      'Running dedicated containers per idle session wastes massive cluster capacity, yet cold-starting from scratch loses in-memory processes, build caches, and filesystem state.',
    whoFeelsIt:
      'Hosted agent platforms, frontier labs, and enterprise platform teams scaling past tens of concurrent agents.',
    whatBreaks: [
      'Cloud bills explode on idle RAM/CPU reservations.',
      'Aggressive container eviction wipes half-finished workspaces mid-conversation.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'context-rot-compaction',
    kind: 'problem',
    problemGroup: 'technical-bottlenecks',
    title: 'Context Rot & Silent Compaction Loss',
    shortLabel: 'Context Rot',
    stratum: 'substrate-context',
    domains: ['universal', 'swe'],
    status: 'active-frontier',
    origin: 'technical',
    beyondVibeCoding: true,
    summary:
      'Even with huge advertised token windows, long agent trajectories accumulate stale tool noise, contradictory dead ends, and lossy summaries that degrade reasoning quality.',
    whyHard:
      'Automatic summarization cannot reliably predict which subtle architectural constraint from turn 4 will matter on turn 60.',
    whoFeelsIt:
      'Anyone running multi-hour coding or research sessions without explicit checkpointing.',
    whatBreaks: [
      'Agents reintroduce bugs they fixed 20 minutes ago or violate an explicit rule stated at session start.',
      'Token cost and latency balloon while output quality drops.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'multi-agent-error-compounding',
    kind: 'problem',
    problemGroup: 'technical-bottlenecks',
    title: 'Multi-Agent Error Compounding & Merge Chaos',
    shortLabel: 'Swarm Error Compounding',
    stratum: 'coordination-topology',
    domains: ['swe', 'enterprise'],
    status: 'active-frontier',
    origin: 'technical',
    summary:
      'Chaining unreliable steps multiplies failure probability, while letting multiple agents edit overlapping code/state causes semantic merge conflicts that pass syntax merges.',
    whyHard:
      'If each handoff is 90% faithful, a 6-step chain fails ~47% of the time—and shared repo contracts drift faster than isolated worktrees can reconcile.',
    whoFeelsIt:
      'Teams experimenting with autonomous multi-agent coding pipelines and enterprise multi-agent workflows.',
    whatBreaks: [
      'Runaway agent-to-agent feedback loops burn tokens debating or re-breaking each other’s changes.',
      'Parallel PRs each pass CI in isolation and break main on merge.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'roleplay-agent-swarms',
    kind: 'problem',
    problemGroup: 'hype-vs-commoditized',
    title: 'Persona-Based "Org Chart" Agent Swarms',
    shortLabel: 'Persona Swarm Hype',
    stratum: 'coordination-topology',
    domains: ['universal', 'swe'],
    status: 'hype-misdiagnosed',
    origin: 'organizational',
    summary:
      'Simulating human corporate org charts ("PM agent" talks to "Architect agent" talks to "Dev agent") usually creates telephone-game context loss rather than better engineering.',
    whyHard:
      'It mistakes human communication boundaries (which exist because humans have separate brains) for good software architecture. Real splits should follow context isolation, permissions, or parallelism—not job titles.',
    whoFeelsIt:
      'Teams seduced by multi-agent framework demos that perform worse than a single well-tooled loop.',
    whatBreaks: [
      '3x–5x token spend and latency with lower accuracy than a single agent + independent verifier.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'ephemeral-code-sandboxing',
    kind: 'problem',
    problemGroup: 'hype-vs-commoditized',
    title: 'Raw Untrusted Code Container Isolation',
    shortLabel: 'Raw Code Sandboxing',
    stratum: 'tools-runtime',
    domains: ['swe', 'enterprise'],
    status: 'largely-solved',
    origin: 'technical',
    summary:
      'Spinning up fast, kernel-isolated ephemeral containers/microVMs to run untrusted agent shell commands is now largely commoditized infrastructure.',
    whyHard:
      'It used to be genuinely hard; today Firecracker, gVisor, CNCF runtimes, and hosted sandboxes make basic compute isolation a commodity. The real unsolved security fight moved up to credentials and data taint.',
    whoFeelsIt:
      'Mostly solved for builders—mainly a trap for founders thinking another raw sandbox startup is a moat.',
    whatBreaks: [
      'Confusing container isolation with end-to-end agent security when secrets and outbound APIs remain exposed.',
    ],
    lastReviewed: '2026-11-28',
  },
  {
    id: 'benchmark-gaming-eval-drift',
    kind: 'problem',
    problemGroup: 'hype-vs-commoditized',
    title: 'Benchmark Gaming & Eval-to-Prod Drift',
    shortLabel: 'Benchmark Gaming & Drift',
    stratum: 'verification-trust',
    domains: ['universal', 'swe', 'enterprise'],
    status: 'hype-misdiagnosed',
    origin: 'technical',
    beyondVibeCoding: true,
    summary:
      'Public agent leaderboards and clean synthetic evals routinely overfit to benchmark scaffolds while masking severe reliability drops on messy production repos and workflows.',
    whyHard:
      'Vendors tune harnesses for isolated pass@1 benchmarks, whereas production failures stem from undocumented state, flaky dependencies, ambiguous user intent, and silent model updates.',
    whoFeelsIt:
      'Engineering leaders buying agent tools off leaderboard charts, and teams surprised when high-eval prompts regress in production.',
    whatBreaks: [
      'Teams pick harnesses from synthetic benchmark rankings and hit immediate walls on private monorepos.',
      'Unpinned model updates shift tool-call behavior silently while static offline evals remain green.',
      'LLM-as-a-judge eval pipelines rubber-stamp plausible but broken outputs.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'brittle-gui-dom-automation',
    kind: 'problem',
    problemGroup: 'technical-bottlenecks',
    title: 'Brittle GUI & DOM-Driven Automation',
    shortLabel: 'Brittle GUI & DOM Loops',
    stratum: 'tools-runtime',
    domains: ['personal', 'enterprise'],
    status: 'active-frontier',
    origin: 'technical',
    summary:
      'Automating web apps and desktop software without stable APIs relies on volatile DOM trees, dynamic CSS selectors, and vision-coordinate guesses whose errors compound over long paths.',
    whyHard:
      'Consumer and legacy GUIs optimize for visual layouts, A/B experiments, and human eyes rather than stable machine contracts—so 95% per-click accuracy fails more than half of 15-step workflows.',
    whoFeelsIt:
      'Personal assistant builders, enterprise RPA replacement teams, and browser automation engineers.',
    whatBreaks: [
      'Routine UI redesigns, cookie modals, or A/B tests derail browser workflows mid-form or mid-checkout.',
      'Vision-based coordinate clicking burns seconds and thousands of tokens per trivial UI action.',
      'Shadow DOMs, canvas renderers, and OS dialogs hide interactive state from standard DOM hooks.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'unpredictable-token-costs',
    kind: 'problem',
    problemGroup: 'economic-incentive',
    title: 'Unpredictable Inference & Token Cost Spikes',
    shortLabel: 'Token Cost Spikes',
    stratum: 'substrate-context',
    domains: ['universal', 'enterprise'],
    status: 'active-frontier',
    origin: 'economic-incentive',
    summary:
      'Autonomous retry loops, broken KV prefix caches, and parallel subagent fan-out produce nonlinear token burn where a single stuck run costs 20x–100x normal usage.',
    whyHard:
      'Every turn in a tool loop re-ingests growing history and tool schemas; when checks fail repeatedly or prompt headers mutate, spend scales quadratically with loop depth.',
    whoFeelsIt:
      'SaaS builders pricing flat-seat agent products on thin gross margins, and enterprises piloting background agent fleets.',
    whatBreaks: [
      'Flat-rate coding and ops subscriptions flip deeply unprofitable on heavy autonomous users.',
      'Minor dynamic prompt edits invalidate KV prefix caches and multiply input costs overnight.',
      'Teams strip context or cap turns prematurely to save spend, causing silent quality drops.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'enterprise-audit-residency',
    kind: 'problem',
    problemGroup: 'economic-incentive',
    title: 'Enterprise Auditability, Data Residency & Liability',
    shortLabel: 'Audit & Data Residency',
    stratum: 'security-agency',
    domains: ['enterprise'],
    status: 'unsolved',
    origin: 'organizational',
    summary:
      'Regulated organizations require tamper-evident decision provenance, regional data residency, and clear legal liability before delegating real writes—needs at odds with opaque cloud model loops.',
    whyHard:
      'When probabilistic models choose tool parameters dynamically, standard RBAC logs cannot reconstruct why an action happened, and third-party model APIs complicate SOC2, GDPR, and HIPAA boundaries.',
    whoFeelsIt:
      'Finance, healthcare, and legal platform teams stuck in security review unable to graduate agents past read-only pilots.',
    whatBreaks: [
      'Procurement stalls indefinitely when vendors cannot guarantee zero retention or strict regional VPC residency.',
      'Auditors cannot assign clear accountability between human delegator, harness vendor, and model provider.',
      'Full trajectory logging for compliance clashes with PII redaction and least-privilege telemetry rules.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'instruction-bloat-conflicts',
    kind: 'problem',
    problemGroup: 'human-ux-friction',
    title: 'Instruction Bloat & Conflicting Rules/Skills',
    shortLabel: 'Rule Bloat & Conflicts',
    stratum: 'substrate-context',
    domains: ['swe', 'personal'],
    status: 'active-frontier',
    origin: 'ux-human',
    beyondVibeCoding: true,
    summary:
      'Teams repeatedly patch agent mistakes by appending lines to CLAUDE.md, AGENTS.md, and skill folders until hundreds of competing prose directives crowd out the real task.',
    whyHard:
      'Unlike strict config files that throw errors on duplicate keys, LLMs silently average or drop conflicting prose rules—and nobody prunes directives written for last month’s edge case.',
    whoFeelsIt:
      'Engineering teams sharing repo rulebooks and power users installing dozens of community skills and MCP servers.',
    whatBreaks: [
      'Agents obey a stale style preference on line 180 while ignoring a critical safety rule on line 12.',
      'Always-on rules and skill descriptions eat working context before the agent inspects a single file.',
      'Incompatible harness directories force teams to maintain drifting copies across tools.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'over-agentifying-workflows',
    kind: 'problem',
    problemGroup: 'hype-vs-commoditized',
    title: 'Over-Agentifying Deterministic Workflows',
    shortLabel: 'Over-Agentifying Work',
    stratum: 'coordination-topology',
    domains: ['universal', 'enterprise'],
    status: 'hype-misdiagnosed',
    origin: 'organizational',
    beyondVibeCoding: true,
    summary:
      'Replacing predictable scripts, SQL queries, or workflow DAGs with open-ended LLM tool loops trades deterministic latency, cost, and reliability for unnecessary improvisation.',
    whyHard:
      'Executive pressure to "ship autonomous agents" rewards flashy loop frameworks over boring deterministic code—even when the underlying business logic has fixed, well-defined branches.',
    whoFeelsIt:
      'Platform engineers stuck babysitting flaky agent pipelines doing work a 50-line state machine handles reliably.',
    whatBreaks: [
      '99% reliable operational pipelines collapse to ~70% end-to-end reliability under probabilistic routing.',
      'Routine formatting and routing latency balloons from milliseconds to tens of seconds.',
      'On-call engineers cannot deterministically replay failed execution paths during incidents.',
    ],
    lastReviewed: '2026-12-12',
  },
  {
    id: 'stale-personal-memory-drift',
    kind: 'problem',
    problemGroup: 'human-ux-friction',
    title: 'Stale Memory & Silent Personal Context Drift',
    shortLabel: 'Stale Personal Memory',
    stratum: 'substrate-context',
    domains: ['personal'],
    status: 'unsolved',
    origin: 'ux-human',
    summary:
      'Personal assistants silently accumulate outdated facts, one-off preferences, and guessed habits in opaque memory stores—steering future actions with no diff history or expiration.',
    whyHard:
      'Human preferences shift with context and time, yet extracted memory snippets lack provenance, TTLs, confidence bounds, or versioned controls to inspect and roll back drift.',
    whoFeelsIt:
      'Consumers and knowledge workers whose assistants keep acting on an old employer, past location, or misunderstood one-time instruction.',
    whatBreaks: [
      'Assistants draft messages or make recommendations using stale assumptions captured months earlier.',
      'Users cannot audit, diff, or undo why an assistant suddenly adopted an unwanted habit.',
      'Work, personal, and sensitive family contexts bleed together inside one unpartitioned memory store.',
    ],
    lastReviewed: '2026-12-12',
  },
];
