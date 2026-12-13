import type { Tour } from '../graph/tourSchema.ts';

export const TOURS: Tour[] = [
  {
    id: 'verification-wall',
    title: 'The Verification Wall: Why Coding Agents Fail After "Done"',
    subtitle:
      'Trace how fast code-generation harnesses amplify review blind spots, why benchmarks mislead, and what behavioral receipts fix.',
    estimatedMinutes: 4,
    audience: 'SWE & AI Engineers',
    steps: [
      {
        id: 'generation-boom',
        plane: 'ecosystem',
        anchorId: null,
        domain: 'swe',
        highlightIds: ['claude-code', 'cursor', 'openai-codex', 'cognition-devin'],
        headline: 'Code generation outpaced review by 10x',
        narration:
          'Modern coding harnesses—from Claude Code and OpenAI Codex to Cursor and Devin—produce multi-file changes in minutes. Solving the typing bottleneck simply moved the real constraint downstream to verification.',
        showInspector: false,
      },
      {
        id: 'exposes-trusting-done',
        plane: 'ecosystem',
        anchorId: 'trusting-done',
        domain: 'swe',
        highlightIds: ['claude-code', 'cursor', 'openai-codex', 'cognition-devin', 'vantle'],
        headline: 'Every major coding harness widens the "Done" gap',
        narration:
          'Anchoring on Trusting "Done" compacts the Ecosystem to an honest pattern: five leading coding harnesses accelerate PR creation while exposing unrequested side-effect risk. Only early layers like Vantle focus directly on behavioral verification.',
        showInspector: false,
      },
      {
        id: 'why-benchmarks-lie',
        plane: 'problems',
        anchorId: 'trusting-done',
        compactSamePlane: false,
        domain: 'swe',
        highlightIds: ['trusting-done', 'benchmark-gaming-eval-drift', 'context-rot-compaction'],
        headline: 'Why green tests and leaderboard scores mislead',
        narration:
          'On the Problems plane, two upstream failures feed this gap: context rot quietly drops earlier constraints, and benchmark gaming hides messy production regressions. Happy-path unit tests miss bugs sitting right beside the requested change.',
        showInspector: false,
      },
      {
        id: 'foundations-stack',
        plane: 'foundations',
        anchorId: null,
        domain: 'swe',
        beyondVibeOnly: true,
        highlightIds: [
          'agent-legible-envs',
          'ground-truth-loops',
          'eval-harnesses-drift',
          'behavioral-verification',
        ],
        headline: 'The four-layer verification stack',
        narration:
          'Moving past vibe coding requires four stacked primitives in Foundations: strict agent-legible types, deterministic test runners, production-trace evals, and behavioral receipts. Each layer asserts something the model cannot reliably self-grade.',
        showInspector: false,
      },
      {
        id: 'eval-tooling',
        plane: 'ecosystem',
        anchorId: 'eval-harnesses-drift',
        domain: 'all',
        highlightIds: ['braintrust'],
        headline: 'CI evals catch model drift, not single-PR side effects',
        narration:
          'Platforms like Braintrust turn production failure slices into regression datasets before prompt or model upgrades ship. Yet offline trace evals still leave open how to verify an individual coding PR touched nothing unexpected.',
        showInspector: false,
      },
      {
        id: 'receipts-frontier',
        plane: 'foundations',
        anchorId: 'behavioral-verification',
        compactSamePlane: true,
        domain: 'swe',
        highlightIds: ['behavioral-verification', 'ground-truth-loops'],
        headline: 'The open frontier: execution receipts over blind diffs',
        narration:
          'Behavioral verification remains unsolved because diff generation outran independent proof. Separating code authoring from tamper-evident execution checks lets engineers review verified behavioral deltas instead of rubber-stamping giant syntax diffs.',
        showInspector: false,
      },
    ],
  },
  {
    id: 'beyond-vibe-coding',
    title: 'Beyond Vibe Coding: Anatomy of a Disciplined Agent Harness',
    subtitle:
      'Replace prompt-and-pray loops with tight context budgets, modular skills, deterministic rails, and mechanical feedback.',
    estimatedMinutes: 4,
    audience: 'Builders & Architects',
    steps: [
      {
        id: 'vibe-lens-overview',
        plane: 'foundations',
        anchorId: null,
        beyondVibeOnly: true,
        highlightIds: [
          'context-engineering',
          'instruction-skill-packaging',
          'ground-truth-loops',
          'deterministic-vs-agentic',
        ],
        headline: 'What separates disciplined systems from vibe coding',
        narration:
          'The Beyond Vibe Coding lens filters out demo hype and spotlights architectural discipline. Durable harnesses pair lean attention budgets and modular skills with deterministic test loops and explicit workflow boundaries.',
        showInspector: false,
      },
      {
        id: 'context-and-rules-trap',
        plane: 'problems',
        anchorId: null,
        beyondVibeOnly: true,
        highlightIds: ['instruction-bloat-conflicts', 'context-rot-compaction'],
        headline: 'Why monolithic rules files silently fail',
        narration:
          'Teams routinely patch agent mistakes by appending rules into one giant CLAUDE.md or cursorrules file. Over multi-turn sessions, conflicting directives crowd attention and accelerate context rot.',
        showInspector: false,
      },
      {
        id: 'packaging-discipline',
        plane: 'ecosystem',
        anchorId: 'instruction-skill-packaging',
        highlightIds: ['claude-code', 'cursor', 'openai-codex'],
        headline: 'Load procedures lazily with scoped rules and skills',
        narration:
          'Modern coding harnesses increasingly split root conventions from path-scoped rules and lazy-loaded Markdown Skills. Keeping always-on headers tiny leaves working tokens for actual code and mechanical diagnostics.',
        showInspector: false,
      },
      {
        id: 'swarm-hype-trap',
        plane: 'problems',
        anchorId: null,
        highlightIds: [
          'roleplay-agent-swarms',
          'multi-agent-error-compounding',
          'over-agentifying-workflows',
        ],
        headline: 'Skip org-chart roleplay and needless agent loops',
        narration:
          'Splitting work across persona-playing "PM", "Architect", and "QA" agents creates telephone-game distortion and multiplies error rates. One deep, well-tooled loop beats roleplay swarms—and predictable pipelines belong in plain code.',
        showInspector: false,
      },
      {
        id: 'hybrid-determinism',
        plane: 'ecosystem',
        anchorId: 'deterministic-vs-agentic',
        highlightIds: ['temporal', 'n8n'],
        headline: 'Wrap bounded AI steps in deterministic rails',
        narration:
          'Tools like Temporal and n8n demonstrate how reliable production teams actually ship: keep orchestration, retries, and state transitions deterministic, and invoke LLMs only inside narrow, schema-checked steps.',
        showInspector: false,
      },
      {
        id: 'verification-loop-close',
        plane: 'foundations',
        anchorId: 'ground-truth-loops',
        compactSamePlane: true,
        highlightIds: [
          'ground-truth-loops',
          'agent-legible-envs',
          'eval-harnesses-drift',
          'behavioral-verification',
        ],
        headline: 'Close every loop against deterministic checks',
        narration:
          'Disciplined engineering finishes at compilers, typecheckers, and real test runners—never a model grading its own prose. Make invariants machine-checkable so every edit runs against ground truth.',
        showInspector: false,
      },
    ],
  },
  {
    id: 'personal-agents-stuck',
    title: 'Why Personal Agents Are Still Stuck (and Where the Whitespace Is)',
    subtitle:
      'Why consumer assistants nail demos and break on real life: brittle GUIs, anti-bot walls, stale memory, and zero-tool whitespace.',
    estimatedMinutes: 4,
    audience: 'Founders & Product',
    steps: [
      {
        id: 'personal-landscape',
        plane: 'foundations',
        anchorId: null,
        domain: 'personal',
        highlightIds: ['browser-gui-substrates', 'local-ondevice-runtimes', 'portable-memory'],
        headline: 'Personal agents lack clean APIs and durable substrates',
        narration:
          'Unlike software engineering—where Git, shells, and compilers give agents text-native handles—personal work spans legacy websites and local desktop apps. Under the Personal lens, core runtime and memory primitives remain transitional or unsolved.',
        showInspector: false,
      },
      {
        id: 'brittle-gui-layer',
        plane: 'problems',
        anchorId: 'browser-gui-substrates',
        domain: 'personal',
        highlightIds: ['brittle-gui-dom-automation', 'prompt-injection-cascades'],
        headline: 'Consumer web automation breaks and leaks trust',
        narration:
          'Anchoring on Browser & GUI Substrates highlights two immediate hazards: volatile DOM layouts derail multi-step tasks, and rendering untrusted web pages inside a signed-in browser exposes personal cookies to prompt injection.',
        showInspector: false,
      },
      {
        id: 'browser-infra-tradeoff',
        plane: 'ecosystem',
        anchorId: 'brittle-gui-dom-automation',
        domain: 'personal',
        highlightIds: ['browserbase-stagehand'],
        headline: 'Browser infrastructure cushions selectors, not incentives',
        narration:
          'Tooling like Browserbase and Stagehand handles headless Chrome hosting and adapts to minor selector churn. Technical wrappers, however, cannot solve adversarial business models.',
        showInspector: false,
      },
      {
        id: 'walled-garden-wall',
        plane: 'problems',
        anchorId: null,
        domain: 'personal',
        whitespaceOnly: true,
        highlightIds: [
          'walled-garden-blocking',
          'stale-personal-memory-drift',
          'cross-harness-portability',
          'prompt-injection-cascades',
        ],
        headline: 'Four unsolved personal problems have zero real fixes',
        narration:
          'The Whitespace lens surfaces four unsolved fault lines with zero targeting tools: consumer walled gardens block bots to protect ad funnels, while stale personal memory, harness lock-in, and taint safety remain wide open.',
        showInspector: false,
      },
      {
        id: 'stale-memory-exposure',
        plane: 'ecosystem',
        anchorId: 'stale-personal-memory-drift',
        domain: 'personal',
        highlightIds: ['letta-mem0'],
        headline: 'Hidden memory stores risk silent context drift',
        narration:
          'Memory layers like Letta and Mem0 persist user context outside single chats. Without expiration, conflict handling, and human-readable diffs, though, background memory extraction can quietly cement stale assumptions.',
        showInspector: false,
      },
      {
        id: 'ondevice-frontier',
        plane: 'foundations',
        anchorId: 'local-ondevice-runtimes',
        compactSamePlane: true,
        domain: 'personal',
        highlightIds: ['local-ondevice-runtimes', 'nhi-capability-auth'],
        headline: 'On-device agents still need scoped capabilities',
        narration:
          'Local runtimes aim to automate mail, calendars, and private files without uploading personal life to third-party clouds. Making them safe still depends on fine-grained OS capability boundaries rather than blanket host access.',
        showInspector: false,
      },
    ],
  },
  {
    id: 'agency-and-trust',
    title: 'The Agency & Trust Gap: From Prompt Injection to Scoped Capabilities',
    subtitle:
      'Why container sandboxes were the easy part—and why capability auth, taint separation, consent UX, and auditability remain the real wall.',
    estimatedMinutes: 4,
    audience: 'Security & Platform',
    steps: [
      {
        id: 'containers-are-commoditized',
        plane: 'problems',
        anchorId: 'ephemeral-code-sandboxing',
        compactSamePlane: false,
        highlightIds: ['ephemeral-code-sandboxing'],
        headline: 'Container isolation is solved; agency security is not',
        narration:
          'Spinning up Firecracker or gVisor sandboxes for untrusted code is largely commoditized infrastructure. The real unsolved fight sits above the kernel: what happens when an agent holds live credentials and reads untrusted external text.',
        showInspector: false,
      },
      {
        id: 'security-foundations',
        plane: 'foundations',
        anchorId: null,
        highlightIds: ['nhi-capability-auth', 'taint-flow-control', 'human-coordination'],
        headline: 'Three primitives govern safe autonomous writes',
        narration:
          'Safe delegation requires three connected Foundations: parameter-scoped non-human identity, architectural taint separation between untrusted data and writes, and consent UX that gates irreversible effects without nagging humans into apathy.',
        showInspector: false,
      },
      {
        id: 'injection-cascade-chain',
        plane: 'problems',
        anchorId: 'prompt-injection-cascades',
        compactSamePlane: false,
        highlightIds: ['prompt-injection-cascades', 'granular-action-consent'],
        headline: 'Approval fatigue widens prompt-injection blast radius',
        narration:
          'When noisy permission popups train users to click Allow blindly, any poisoned email, ticket, or PR comment inherits the human’s write authority—propagating unintended writes across connected tools.',
        showInspector: false,
      },
      {
        id: 'consent-ecosystem-slice',
        plane: 'ecosystem',
        anchorId: 'granular-action-consent',
        highlightIds: ['stripe-mcp', 'okta-agent-auth'],
        headline: 'Incumbents secure silos, not cross-tool agency',
        narration:
          'Stripe MCP enforces threshold approvals on money-moving APIs, while Okta and Auth0 bring enterprise SSO to agent tokens. Each secures its own perimeter, leaving no unified cross-tool consent firewall or taint boundary.',
        showInspector: false,
      },
      {
        id: 'mcp-injection-tradeoff',
        plane: 'ecosystem',
        anchorId: 'prompt-injection-cascades',
        highlightIds: ['mcp', 'stripe-mcp', 'browserbase-stagehand'],
        headline: 'Tool servers and browsers expand the attack surface',
        narration:
          'Anchoring on Prompt Injection & Taint exposes an uncomfortable asymmetry: zero tools solve it today, yet third-party MCP servers, financial write APIs, and live web browsers all widen the blast radius.',
        showInspector: false,
      },
      {
        id: 'enterprise-compliance-gap',
        plane: 'problems',
        anchorId: null,
        domain: 'enterprise',
        whitespaceOnly: true,
        highlightIds: ['enterprise-audit-residency', 'prompt-injection-cascades'],
        headline: 'Auditability and residency stall enterprise pilots',
        narration:
          'Under the Enterprise whitespace lens, technical taint sits right beside governance reality: regulated teams still lack tamper-evident decision provenance, strict residency controls, and clear liability when probabilistic agents act.',
        showInspector: false,
      },
    ],
  },
];
