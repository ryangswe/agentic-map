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
];
