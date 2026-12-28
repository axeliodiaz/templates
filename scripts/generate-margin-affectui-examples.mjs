#!/usr/bin/env node
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const obsidianPlanDir = '/Users/axelio/Library/CloudStorage/GoogleDrive-diaz.axelio@gmail.com/Mi unidad/Obsidian/Axelio/FelixPago/Tasks/plans'

const EXISTING_EXAMPLES = [
  ['Prompt library', 'prompt-library'],
  ['Agent orchestration', 'agent-orchestration'],
  ['Agent crew', 'agent-crew'],
  ['Payment ticket', 'payment-ticket'],
  ['Agent toasts', 'agent-toasts'],
  ['Transactional emails', 'correos'],
  ['Squash → force push', 'squash-force-push'],
  ['Squash sub-modules', 'squash-force-push/submodules'],
  ['Agent Router', 'agent-router'],
  ['Agent Flame Graph', 'agent-flame-graph'],
  ['PR lifecycle', 'pr-lifecycle'],
  ['Workflow run timeline', 'workflow-run-timeline'],
  ['Live session', 'live-session'],
]

const COMMON_ACCESSIBILITY = [
  'Use visible labels, status text, and focus rings; do not rely on color alone.',
  'Keep interactive targets keyboard reachable in DOM order.',
  'Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset.',
]

const COMMON_MOTION = [
  'Transitions use <code>var(--motion-duration)</code> for state changes and become instant under <code>prefers-reduced-motion: reduce</code>.',
  'Motion should clarify selection, state, and grouping; it should never hide the underlying data.',
]

const COMMON_RESPONSIVE = [
  'Desktop surfaces can use a two-column grid when needed, but must collapse to one column below 860px.',
  'Panels, chips, and controls should wrap cleanly with no horizontal scrolling.',
]

const COMMON_AI_NOTES = [
  'Keep the JSON definition and the rendered preview semantically aligned.',
  'Use Relay labels and realistic synthetic data: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks, and worktrees.',
  'Prefer deterministic copy over vague placeholder language.',
]

function pRows(title, items, extra = {}) {
  return { type: 'rows', title, items, ...extra }
}
function pTimeline(title, items, extra = {}) {
  return { type: 'timeline', title, items, ...extra }
}
function pStats(title, items, extra = {}) {
  return { type: 'stats', title, items, ...extra }
}
function pMeters(title, items, extra = {}) {
  return { type: 'meters', title, items, ...extra }
}
function pSteps(title, items, extra = {}) {
  return { type: 'steps', title, items, ...extra }
}
function pColumns(title, columns, extra = {}) {
  return { type: 'columns', title, columns, ...extra }
}
function pKv(title, items, extra = {}) {
  return { type: 'kv', title, items, ...extra }
}
function pEmpty(title, detail, actions, extra = {}) {
  return { type: 'empty', title, detail, actions, ...extra }
}
function pCallout(title, detail, actions, extra = {}) {
  return { type: 'callout', title, detail, actions, ...extra }
}

function entry(data) {
  return {
    accessibility: data.accessibility || COMMON_ACCESSIBILITY,
    motion: data.motion || COMMON_MOTION,
    responsive: data.responsive || COMMON_RESPONSIVE,
    aiNotes: data.aiNotes || COMMON_AI_NOTES,
    ...data,
  }
}

const entries = [
  entry({
    slug: 'tool-call-cards',
    title: 'Tool call cards',
    tier: 'Tier A',
    targetArea: 'AI / Sessions',
    intro: 'Grouped tool call cards for thinking loaders, with per-call status, latency, and source context.',
    previewLabel: 'Thinking loader · grouped tool activity',
    whenToUse: ['Show structured tool activity inside a single agent step.', 'Summarize multiple related tool calls without flooding the transcript.'],
    whenNotToUse: ['Do not use it for raw logs or full traces.', 'Do not flatten approvals and human input into tool rows.'],
    apiRows: [['meta', 'Header copy, badges, and route context.'], ['controls', 'Optional grouped view switches like Running vs Review.'], ['panels', 'Grouped rows and timelines for tool bundles and follow-up events.'], ['footerNote', 'Short note clarifying what the demo is showing.']],
    keyboard: [['Tab / Shift+Tab', 'Move between grouped view toggles and interactive cards.'], ['Enter / Space', 'Activate a grouped control.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'tool-call-cards',
      meta: { eyebrow: 'Relay · Thinking', title: 'Tool call activity', subtitle: 'Grouped tool-call cards for one agent turn.', badges: ['read-only', 'synthetic'] },
      controls: [{ id: 'phase', label: 'Phase', options: ['Running', 'Review'], selected: 'Running' }],
      metrics: [{ label: 'Calls', value: '6', detail: '3 groups' }, { label: 'Latency', value: '1.8s', detail: 'p95 sample' }],
      panels: [
        pRows('Grouped calls', [
          { title: 'ClickUp task sync', body: 'Fetched task details, status map, and related PR hints.', meta: '3 calls · 420 ms', chips: ['ClickUp', 'read'], status: 'success' },
          { title: 'GitHub context', body: 'Loaded PR title, branch, and unresolved review notes.', meta: '2 calls · 640 ms', chips: ['GitHub', 'review'], status: 'warning' },
          { title: 'Render follow-up', body: 'Prepared a deterministic next-step summary for the operator.', meta: '1 call · 210 ms', chips: ['Summary'], status: 'success' },
        ], { span: 2 }),
        pTimeline('Thinking loader', [
          { time: '00:00', title: 'Loader started', detail: 'Queued grouped tool calls for the active turn.', status: 'success' },
          { time: '00:01', title: 'GitHub call slowed down', detail: 'One request fell back to cached PR metadata.', status: 'warning' },
          { time: '00:02', title: 'Summary assembled', detail: 'The card rolls up the group into a single readable block.', status: 'success' },
        ], { when: { phase: 'Running' } }),
        pCallout('Review mode', 'Swap from live progress to a compact audit view once the agent turn finishes.', ['Hide timings', 'Show sources'], { when: { phase: 'Review' } }),
      ],
      footerNote: 'Use grouped tool cards when the operator cares about the outcome of related calls, not every raw line.',
    },
  }),
  entry({
    slug: 'thinking-state',
    title: 'Thinking state',
    tier: 'Tier A',
    targetArea: 'AI / Sessions',
    intro: 'A premium thinking-state surface for long-running agent work with visible hypotheses, progress, and risk.',
    previewLabel: 'Pro-level thinking panel',
    whenToUse: ['Show long-lived agent work that benefits from operator trust.', 'Explain what the system is checking before it takes a risky action.'],
    whenNotToUse: ['Do not use it for instant tasks that finish in under a second.', 'Do not expose hidden chain-of-thought or sensitive raw reasoning.'],
    apiRows: [['meta', 'Current run title, status, and high-level context.'], ['metrics', 'Progress, confidence, and risk counters.'], ['panels', 'Visible hypotheses, checks, and next-step panels.']],
    keyboard: [['Tab / Shift+Tab', 'Move across state toggles and visible sections.'], ['Enter / Space', 'Switch visible mode or confirm the focused state pill.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'thinking-state',
      meta: { eyebrow: 'Relay · Sessions', title: 'Thinking state', subtitle: 'Visible progress for long-running reasoning.', badges: ['operator view'] },
      controls: [{ id: 'mode', label: 'Mode', options: ['Investigating', 'Composing'], selected: 'Investigating' }],
      metrics: [{ label: 'Confidence', value: '82%', detail: 'after 4 checks' }, { label: 'Risk', value: 'Low', detail: 'read-only so far' }, { label: 'Elapsed', value: '2m 14s', detail: 'live sample' }],
      panels: [
        pSteps('Active checks', [
          { label: 'Collect PR context', detail: 'Opened review summary, checks, and linked worktrees.', status: 'success' },
          { label: 'Cross-check task state', detail: 'Comparing ClickUp task status with PR readiness.', status: 'warning' },
          { label: 'Assemble operator summary', detail: 'Preparing the final concise explanation.', status: 'neutral' },
        ], { span: 2 }),
        pRows('Visible hypotheses', [
          { title: 'The PR is blocked by approvals', body: 'Two comments are resolved, but one approval gate is still open.', meta: 'current best lead', status: 'warning' },
          { title: 'The task can advance after sync', body: 'No code risk found once lifecycle state matches GitHub.', meta: 'secondary lead', status: 'success' },
        ], { when: { mode: 'Investigating' } }),
        pCallout('Composing mode', 'Collapse the checks into one operator-ready explanation before the next action fires.', ['Generate recap', 'Keep watching'], { when: { mode: 'Composing' } }),
      ],
      footerNote: 'Thinking-state panels should expose useful operator-facing progress without dumping raw reasoning.',
    },
  }),
  entry({
    slug: 'model-picker',
    title: 'Model picker',
    tier: 'Tier A',
    targetArea: 'AI / Maestro',
    intro: 'A model picker for Maestro that compares speed, quality, and cost with Relay-specific labels.',
    previewLabel: 'Maestro model selection',
    whenToUse: ['Choose between fast, balanced, and deep-reasoning models before a run starts.', 'Surface constraints like context window or cost class inline.'],
    whenNotToUse: ['Do not show it when the model is fixed by automation.', 'Do not bury critical limits like cost class or speed in hover-only affordances.'],
    apiRows: [['controls', 'Segmented selection for task profile or pricing mode.'], ['metrics', 'Quick comparison chips for speed, context, and cost.'], ['panels', 'Model cards and decision guidance.']],
    keyboard: [['Tab / Shift+Tab', 'Move across model filters and cards.'], ['Enter / Space', 'Choose the focused model card.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'model-picker',
      meta: { eyebrow: 'Relay · Maestro', title: 'Model picker', subtitle: 'Pick the right model for the next run.', badges: ['balanced defaults'] },
      controls: [{ id: 'profile', label: 'Profile', options: ['Fast', 'Balanced', 'Deep'], selected: 'Balanced' }],
      metrics: [{ label: 'Default', value: 'Claude Sonnet 5.5', detail: 'general work' }, { label: 'Fastest', value: 'Gemini 2.5 Flash', detail: 'low-cost scans' }],
      panels: [
        pRows('Available models', [
          { title: 'Claude Sonnet 5.5', body: 'Best default for PR reviews, summaries, and deterministic edits.', meta: 'Balanced · 200k context', chips: ['Default', 'quality'], status: 'success' },
          { title: 'Gemini 2.5 Flash', body: 'Low-latency option for queue triage and first-pass scans.', meta: 'Fast · low cost', chips: ['speed'], status: 'neutral' },
          { title: 'Claude Opus 5.5', body: 'Use when the run needs deeper planning or synthesis.', meta: 'Deep · highest cost', chips: ['planning'], status: 'warning' },
        ], { span: 2 }),
        pCallout('Selection guidance', 'Balanced is preselected for most Relay tasks; operators can still override when latency or depth matters.', ['Keep default', 'Pin per workflow'], { when: { profile: 'Balanced' } }),
        pCallout('Fast profile', 'Bias toward low-latency models when the surface is scanning many small items.', ['Use flash models'], { when: { profile: 'Fast' } }),
        pCallout('Deep profile', 'Bias toward models with stronger planning and synthesis when the run will produce a multi-step plan.', ['Use opus models'], { when: { profile: 'Deep' } }),
      ],
      footerNote: 'Model pickers should explain trade-offs in plain language instead of exposing only provider names.',
    },
  }),
  entry({
    slug: 'toaster-stack',
    title: 'Toaster stack',
    tier: 'Tier A',
    targetArea: 'Global notifications',
    intro: 'Promise-aware toast stacks that show pending, success, and retryable failure states for Relay actions.',
    previewLabel: 'Promise toasts',
    whenToUse: ['Report short-lived async work like branch sync, tests, or auto-complete actions.', 'Surface retry paths without forcing a modal.'],
    whenNotToUse: ['Do not use toast stacks for durable task state or approvals.', 'Do not stack endless informational toasts that never resolve or dismiss.'],
    apiRows: [['metrics', 'Summary counts for active and queued notifications.'], ['panels', 'Pending, success, and failure toast rows plus action guidance.']],
    keyboard: [['Tab / Shift+Tab', 'Move through visible toasts and actions.'], ['Enter / Space', 'Activate the focused toast action.'], ['Escape', 'Dismiss the focused non-blocking toast.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'toaster-stack',
      meta: { eyebrow: 'Relay · Notifications', title: 'Toaster stack', subtitle: 'Promise toasts for local agent work.', badges: ['async', 'non-modal'] },
      metrics: [{ label: 'Visible', value: '3', detail: '1 pending' }, { label: 'Queue', value: '2', detail: 'waiting' }],
      panels: [
        pRows('Visible toasts', [
          { title: 'Syncing PR lifecycle', body: 'Relay is comparing GitHub phase changes with the local task state.', meta: 'pending', chips: ['promise', 'background'], status: 'warning' },
          { title: 'Tests passed', body: '47 checks completed in 58 seconds.', meta: 'success', chips: ['CI', 'done'], status: 'success' },
          { title: 'Worktree cleanup failed', body: 'One stale worktree could not be removed.', meta: 'retry available', chips: ['cleanup', 'retry'], status: 'danger' },
        ], { span: 2 }),
        pCallout('Toast rules', 'Keep the stack small, preserve a retry path for failures, and auto-dismiss only when the outcome is clearly safe.', ['Retry', 'Open details'] ),
      ],
      footerNote: 'Promise toasts are for feedback, not for core navigation or durable records.',
    },
  }),
  entry({
    slug: 'autonomy-dial',
    title: 'Autonomy dial',
    tier: 'Tier A',
    targetArea: 'Agents / PR Auto-Pilot',
    intro: 'A clear autonomy dial for dry-run, assisted, and live execution modes in PR Auto-Pilot.',
    previewLabel: 'PR Auto-Pilot autonomy',
    whenToUse: ['Let the operator control how much the system can do automatically.', 'Make destructive vs non-destructive modes visible before execution starts.'],
    whenNotToUse: ['Do not hide autonomy mode inside a settings drawer.', 'Do not allow live mode without explaining what it can trigger.'],
    apiRows: [['controls', 'Mode selector for Dry run, Assisted, or Live.'], ['metrics', 'Coverage and guardrail counters per mode.'], ['panels', 'Mode summary, allowed actions, and warnings.']],
    keyboard: [['Tab / Shift+Tab', 'Move between autonomy options and warning panels.'], ['Enter / Space', 'Select the focused autonomy mode.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'autonomy-dial',
      meta: { eyebrow: 'Relay · PR Auto-Pilot', title: 'Autonomy dial', subtitle: 'Set how far automation can go for this run.', badges: ['guardrails'] },
      controls: [{ id: 'mode', label: 'Autonomy', options: ['Dry run', 'Assisted', 'Live'], selected: 'Dry run' }],
      metrics: [{ label: 'Rules enabled', value: '12', detail: 'current setup' }, { label: 'Auto-apply', value: '0', detail: 'dry run' }],
      panels: [
        pCallout('Dry run', 'Simulate actions, show what would happen, and never write changes or submit reviews.', ['Review preview', 'Compare rules'], { when: { mode: 'Dry run' }, span: 2 }),
        pCallout('Assisted', 'Prepare actions and artifacts, but wait for an operator to confirm before writes.', ['Require approval', 'Preview commands'], { when: { mode: 'Assisted' }, span: 2 }),
        pCallout('Live', 'Allow the worker to execute its enabled rules directly once safeguards are satisfied.', ['Show safeguards', 'Audit actions'], { when: { mode: 'Live' }, span: 2 }),
        pRows('Guardrails', [
          { title: 'Destructive writes', body: 'Only available in Live when approvals are satisfied.', meta: 'guarded', status: 'warning' },
          { title: 'Human approvals', body: 'Always required for permission changes and risky publish actions.', meta: 'enforced', status: 'success' },
        ]),
      ],
      footerNote: 'Autonomy dials should be obvious, reversible, and explained in plain operator language.',
    },
  }),
  entry({
    slug: 'agent-queue',
    title: 'Agent queue',
    tier: 'Tier A',
    targetArea: 'AI / Queue',
    intro: 'A queue surface for Maestro FIFO work plus visible Auto-Worker slots and concurrency.',
    previewLabel: 'FIFO queue and worker slots',
    whenToUse: ['Show which jobs are queued, running, or waiting for slots.', 'Explain concurrency limits without forcing the user into logs or settings.'],
    whenNotToUse: ['Do not use it for full historical auditing.', 'Do not mix queue order with project priorities unless that relationship is explicit.'],
    apiRows: [['metrics', 'Queued, running, and blocked counters.'], ['panels', 'Lane rows for FIFO items and active worker slots.']],
    keyboard: [['Tab / Shift+Tab', 'Move through queue controls and lane cards.'], ['Enter / Space', 'Activate the focused lane action or filter.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'agent-queue',
      meta: { eyebrow: 'Relay · Queue', title: 'Agent queue', subtitle: 'FIFO work with visible slot capacity.', badges: ['auto-worker'] },
      metrics: [{ label: 'Queued', value: '8', detail: 'FIFO order' }, { label: 'Running', value: '3', detail: '2 review · 1 resolve' }, { label: 'Slots', value: '3/5', detail: 'available' }],
      panels: [
        pRows('Active slots', [
          { title: 'Review slot 1', body: 'PR #517 · lifecycle sync verification', meta: 'running', chips: ['review'], status: 'success' },
          { title: 'Review slot 2', body: 'PR #522 · comments triage', meta: 'running', chips: ['review'], status: 'success' },
          { title: 'Resolve slot 1', body: 'Task pipeline · submit phase', meta: 'running', chips: ['resolve'], status: 'warning' },
        ]),
        pRows('Queued next', [
          { title: 'General Tasks stats polish', body: 'Waiting for first free review slot.', meta: '#1 in queue', chips: ['queued'], status: 'neutral' },
          { title: 'Worktree cleanup follow-up', body: 'Blocked behind one resolve lane.', meta: '#2 in queue', chips: ['queued'], status: 'neutral' },
          { title: 'PR hover-card adoption', body: 'Ready to claim once review slots drain.', meta: '#3 in queue', chips: ['queued'], status: 'neutral' },
        ]),
      ],
      footerNote: 'Make slot pressure visible so operators understand why a ready job has not started yet.',
    },
  }),
  entry({
    slug: 'message-actions',
    title: 'Message actions',
    tier: 'Tier A',
    targetArea: 'Sessions / Chat',
    intro: 'Message-level actions plus code-block polish for copying, expanding, and operating on assistant output.',
    previewLabel: 'Chat actions and code polish',
    whenToUse: ['Expose next-step actions directly on useful messages or code blocks.', 'Reduce copy/paste friction in operator chat surfaces.'],
    whenNotToUse: ['Do not overload every message with high-noise actions.', 'Do not make actions destructive without context or confirmation.'],
    apiRows: [['panels', 'Message action rows and code-block affordances.'], ['footerNote', 'Guidance on when to surface the action bar.']],
    keyboard: [['Tab / Shift+Tab', 'Move through actions in message order.'], ['Enter / Space', 'Run the focused action.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'message-actions',
      meta: { eyebrow: 'Relay · Sessions', title: 'Message actions', subtitle: 'Quick actions for useful chat output.', badges: ['copy', 'follow-up'] },
      panels: [
        pRows('Message action bar', [
          { title: 'Open in Relay', body: 'Jump from a PR summary into the matching Relay detail view.', meta: 'inline action', chips: ['open', 'context'], status: 'success' },
          { title: 'Create follow-up', body: 'Turn the current summary into a new agent run or review item.', meta: 'secondary action', chips: ['branch', 'review'], status: 'neutral' },
        ], { span: 2 }),
        pCallout('Code block polish', 'Give code snippets a clear header with language, copy, expand, and run-safe affordances.', ['Copy block', 'Expand', 'Compare diff']),
        pColumns('Suggested actions', [
          { title: 'Message', items: ['Reply', 'Open file', 'Summarize diff'] },
          { title: 'Code block', items: ['Copy', 'Expand', 'Show structure'] },
        ]),
      ],
      footerNote: 'Only show actions that clearly follow from the message content and operator intent.',
    },
  }),
  entry({
    slug: 'segmented-control',
    title: 'Segmented control',
    tier: 'Tier A',
    targetArea: 'Shared controls',
    intro: 'Enhanced segmented-control demos for compact view switching across Relay surfaces.',
    previewLabel: 'Compact view switching',
    whenToUse: ['Switch between a small number of mutually exclusive views.', 'Expose context-preserving filters without opening a menu.'],
    whenNotToUse: ['Do not use it for long lists of options.', 'Do not treat destructive or confirmatory actions as simple segments.'],
    apiRows: [['controls', 'Segment options and selected state.'], ['panels', 'Reference examples of compact, icon-first, and status-aware segments.']],
    keyboard: [['Tab / Shift+Tab', 'Move into or out of each segmented group.'], ['Enter / Space', 'Select the focused segment.'], ['Arrow keys', 'Optional left/right navigation inside a group when implemented.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'segmented-control',
      meta: { eyebrow: 'Relay · Controls', title: 'Segmented control', subtitle: 'Small, clear, context-preserving view switches.', badges: ['shared control'] },
      controls: [{ id: 'density', label: 'Density', options: ['Default', 'Compact', 'Status'], selected: 'Default' }],
      panels: [
        pRows('Examples', [
          { title: 'Hoy summary', body: 'Overview · Queue · Risks', meta: 'text-only', chips: ['small'], status: 'neutral' },
          { title: 'Session transcript', body: 'Preview · Code · Structure', meta: 'developer surface', chips: ['docs'], status: 'success' },
          { title: 'PR inbox', body: 'All · Waiting · Mine', meta: 'status-aware', chips: ['filter'], status: 'warning' },
        ], { span: 2 }),
        pCallout('Compact mode', 'Bias toward short labels and preserve enough padding for touch targets.', ['Use for tabs'], { when: { density: 'Compact' } }),
        pCallout('Status mode', 'Use muted status cues to show counts or urgency without turning the control into a chart.', ['Show counts'], { when: { density: 'Status' } }),
      ],
      footerNote: 'Segmented controls are best when the user can predict the result of each option immediately.',
    },
  }),
  entry({
    slug: 'filter-menu',
    title: 'Filter menu',
    tier: 'Tier A',
    targetArea: 'Shared controls',
    intro: 'A compact filter-menu pattern for status, owner, and source filters with visible active chips.',
    previewLabel: 'Filter menu with active chips',
    whenToUse: ['Bundle several secondary filters into one compact control.', 'Keep the current filter state visible after the menu closes.'],
    whenNotToUse: ['Do not hide the primary navigation inside a filter menu.', 'Do not make filter state invisible after selection.'],
    apiRows: [['controls', 'Top-level filter groups such as status, owner, or source.'], ['panels', 'Visible active-chip output plus grouped menu contents.']],
    keyboard: [['Tab / Shift+Tab', 'Move between filter groups and active chips.'], ['Enter / Space', 'Open or apply a filter option.'], ['Escape', 'Close the active menu layer.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'filter-menu',
      meta: { eyebrow: 'Relay · Controls', title: 'Filter menu', subtitle: 'One menu, visible active state.', badges: ['status', 'owner', 'source'] },
      metrics: [{ label: 'Active filters', value: '3', detail: 'status · owner · source' }],
      panels: [
        pRows('Active filters', [
          { title: 'Status: Waiting review', body: 'PR inbox narrowed to unresolved review work.', meta: 'active', chips: ['status'], status: 'warning' },
          { title: 'Owner: Felix', body: 'Only items currently assigned to the signed-in operator.', meta: 'active', chips: ['owner'], status: 'success' },
          { title: 'Source: ClickUp', body: 'General Tasks hidden for the current slice.', meta: 'active', chips: ['source'], status: 'neutral' },
        ]),
        pColumns('Menu groups', [
          { title: 'Status', items: ['All', 'Waiting review', 'Blocked', 'Ready'] },
          { title: 'Owner', items: ['Anyone', 'Felix', 'Me', 'Unassigned'] },
          { title: 'Source', items: ['All', 'ClickUp', 'General Tasks', 'PR Auto-Pilot'] },
        ]),
      ],
      footerNote: 'Always mirror the selected filters as visible chips or summary text once the menu closes.',
    },
  }),
  entry({
    slug: 'hover-card',
    title: 'Hover card',
    tier: 'Tier A',
    targetArea: 'GitHub / PR chips',
    intro: 'A hover-card pattern for PR chips that previews context before the user commits to navigation.',
    previewLabel: 'PR chip preview',
    whenToUse: ['Provide quick PR context from a compact chip or link.', 'Help operators disambiguate several related PRs before opening one.'],
    whenNotToUse: ['Do not place critical actions inside hover-only surfaces.', 'Do not use it as the only way to read important status.'],
    apiRows: [['panels', 'Anchor chip rows and the expanded hover-card preview.'], ['footerNote', 'Guidance for fallback on touch and keyboard use.']],
    keyboard: [['Tab / Shift+Tab', 'Move focus to the anchor chip.'], ['Enter / Space', 'Open the same details in the primary surface when hover is unavailable.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'hover-card',
      meta: { eyebrow: 'Relay · GitHub', title: 'Hover card', subtitle: 'Preview a PR from a chip before opening it.', badges: ['chip preview'] },
      panels: [
        pRows('Related PR chips', [
          { title: 'relay#517', body: 'ClickUp lifecycle sync for merged PRs.', meta: 'open', chips: ['Related PR'], status: 'success' },
          { title: 'relay#522', body: 'Queue worker slot counters.', meta: 'draft', chips: ['Related PR'], status: 'warning' },
        ]),
        pKv('Hover card preview', [
          { label: 'Title', value: 'Sync merged PR lifecycle back to ClickUp' },
          { label: 'Branch', value: 'feat/clickup-lifecycle-sync' },
          { label: 'Review', value: '2 approvals · 1 unresolved note' },
          { label: 'Next action', value: 'Open in Relay' },
        ]),
      ],
      footerNote: 'Touch and keyboard users should always have a non-hover path to the same details.',
    },
  }),
  entry({
    slug: 'number-ticker',
    title: 'Number ticker',
    tier: 'Tier A',
    targetArea: 'Hoy / KPI surfaces',
    intro: 'A number ticker for KPI cards that makes small state changes legible without turning them into a chart.',
    previewLabel: 'Live KPI movement',
    whenToUse: ['Show small changes in counts, budget, or queue size.', 'Help operators notice movement in top-line metrics.'],
    whenNotToUse: ['Do not animate numbers that change too frequently to read.', 'Do not replace a real trend chart when historical context matters.'],
    apiRows: [['metrics', 'Ticker cards with value, delta, and supporting detail.'], ['panels', 'Context about what changed and why.']],
    keyboard: [['Tab / Shift+Tab', 'Move between the KPI cards and related panels.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'number-ticker',
      meta: { eyebrow: 'Relay · Hoy', title: 'Number ticker', subtitle: 'Small KPI movement with readable deltas.', badges: ['KPI'] },
      metrics: [
        { label: 'Queued reviews', value: '14', detail: '+3 since 09:00' },
        { label: 'Open approvals', value: '5', detail: '-1 in the last hour' },
        { label: 'Auto-worker slots', value: '3/5', detail: '2 free' },
      ],
      panels: [
        pCallout('Ticker guidance', 'Animate only the delta or the last changed digits so the operator notices movement without losing the exact value.', ['Use for KPIs']),
        pRows('Why it moved', [
          { title: 'Queue grew', body: 'Three new PR reviews entered the FIFO queue after lunch.', meta: 'recent change', status: 'warning' },
          { title: 'Approvals dropped', body: 'One PR moved from waiting approvals to ready to merge.', meta: 'recent change', status: 'success' },
        ]),
      ],
      footerNote: 'A number ticker should emphasize clarity over spectacle.',
    },
  }),
  entry({
    slug: 'empty-state',
    title: 'Empty state',
    tier: 'Tier A',
    targetArea: 'Shared empty states',
    intro: 'A flexible empty-state pattern for calm first-use, no-results, and fully-cleared Relay surfaces.',
    previewLabel: 'Structured empty states',
    whenToUse: ['Explain why a surface is empty and what the operator can do next.', 'Turn blank views into action-oriented starting points.'],
    whenNotToUse: ['Do not use a generic “nothing here” message when a specific reason exists.', 'Do not hide the primary recovery action.'],
    apiRows: [['panels', 'First-use, no-results, and cleared-state examples.'], ['footerNote', 'Guidance for the next-step CTA.']],
    keyboard: [['Tab / Shift+Tab', 'Move to the recovery or setup actions.'], ['Enter / Space', 'Activate the focused recovery action.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'empty-state',
      meta: { eyebrow: 'Relay · Shared', title: 'Empty state', subtitle: 'Action-oriented empty surfaces.', badges: ['first use', 'no results'] },
      panels: [
        pEmpty('No sessions yet', 'Start a new Maestro session or open an existing thread from the sidebar.', ['Start session', 'Open history'], { icon: '○' }),
        pEmpty('No results for current filters', 'Clear the active owner and status filters to widen the current view.', ['Clear filters', 'Edit menu'], { icon: '⌕' }),
        pEmpty('All clear', 'There are no waiting approvals right now. Use this quiet state to review queued follow-up work.', ['Open queue', 'View Hoy'], { icon: '✓' }),
      ],
      footerNote: 'Empty states should always answer: what happened, why, and what should the operator do next?',
    },
  }),

  entry({
    slug: 'running-now',
    title: 'Running now',
    tier: 'Tier B',
    targetArea: 'Top bar',
    intro: 'A compact running-now header pill for whatever Relay is actively doing in the background.',
    previewLabel: 'Header activity pill',
    whenToUse: ['Expose the single most important active job in a compact surface.', 'Keep background work visible without opening a full queue view.'],
    whenNotToUse: ['Do not try to summarize many unrelated jobs in one pill.', 'Do not use it as the only place to manage failures.'],
    apiRows: [['metrics', 'Small counters like active jobs or free slots.'], ['panels', 'Header pill states and escalation path.']],
    keyboard: [['Tab / Shift+Tab', 'Move to the pill or its companion action.'], ['Enter / Space', 'Open the detailed queue or run view.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'running-now',
      meta: { eyebrow: 'Relay · Header', title: 'Running now', subtitle: 'One compact live-status pill.', badges: ['header pill'] },
      metrics: [{ label: 'Active jobs', value: '3', detail: '1 highlighted' }],
      panels: [
        pCallout('Header pill', 'Running now · Resolve lifecycle sync for relay#517 · 2m 14s · Open queue', ['Open queue', 'Pause worker'], { span: 2 }),
        pRows('Fallback states', [
          { title: 'Idle', body: 'No active jobs; hide the pill or switch to a calm idle state.', meta: 'quiet', status: 'neutral' },
          { title: 'Blocked', body: 'Swap the accent to a warning tone and expose the blocking reason.', meta: 'needs attention', status: 'warning' },
        ]),
      ],
      footerNote: 'The running-now pill should summarize one thing well, not many things badly.',
    },
  }),
  entry({
    slug: 'agent-recap',
    title: 'Agent recap',
    tier: 'Tier B',
    targetArea: 'Hoy / Away summary',
    intro: 'An away-summary style recap for what agents changed while the operator was gone.',
    previewLabel: 'Away summary recap',
    whenToUse: ['Summarize a block of unattended progress when the operator returns.', 'Highlight what changed, what failed, and what still needs human attention.'],
    whenNotToUse: ['Do not duplicate a full activity feed.', 'Do not collapse blocking failures into a feel-good summary.'],
    apiRows: [['metrics', 'Count of completed, blocked, and pending items.'], ['panels', 'Summary cards, notable changes, and next actions.']],
    keyboard: [['Tab / Shift+Tab', 'Move through recap sections and next actions.'], ['Enter / Space', 'Open the focused follow-up item.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'agent-recap',
      meta: { eyebrow: 'Relay · Hoy', title: 'Agent recap', subtitle: 'What changed while you were away.', badges: ['away summary'] },
      metrics: [{ label: 'Completed', value: '7', detail: 'since 09:00' }, { label: 'Blocked', value: '2', detail: 'need human input' }],
      panels: [
        pRows('Notable changes', [
          { title: '3 PR reviews finished', body: 'One lifecycle sync shipped, two more are ready for final review.', meta: 'latest', status: 'success' },
          { title: '1 worktree stalled', body: 'A stale branch could not be submitted and needs cleanup.', meta: 'needs attention', status: 'warning' },
          { title: 'Queue drained by 5', body: 'Review slots stayed saturated through the morning.', meta: 'trend', status: 'success' },
        ], { span: 2 }),
        pCallout('Next best action', 'Open the stalled worktree first, then approve the ready lifecycle sync follow-up.', ['Open queue', 'Open worktree'] ),
      ],
      footerNote: 'A recap should feel like a useful briefing, not a random collection of events.',
    },
  }),
  entry({
    slug: 'approval-gates',
    title: 'Approval gates',
    tier: 'Tier B',
    targetArea: 'GitHub / Decisions',
    intro: 'Approval cards and decision inbox patterns for human sign-off before risky Relay actions.',
    previewLabel: 'Decision inbox',
    whenToUse: ['Pause automation until a human chooses approve, reject, or ask for changes.', 'Make decision context visible without forcing a full detail page.'],
    whenNotToUse: ['Do not use it for informational notices.', 'Do not hide the consequence of each choice.'],
    apiRows: [['panels', 'Decision rows and approval card details.'], ['footerNote', 'Rules for when a human decision is required.']],
    keyboard: [['Tab / Shift+Tab', 'Move between decision rows and actions.'], ['Enter / Space', 'Approve, reject, or open details for the focused card.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'approval-gates',
      meta: { eyebrow: 'Relay · Decisions', title: 'Approval gates', subtitle: 'Human decisions before risky writes.', badges: ['approve', 'reject'] },
      panels: [
        pRows('Decision inbox', [
          { title: 'Complete ClickUp task after merge', body: 'relay#517 is merged and ready to close the linked task.', meta: 'awaiting decision', chips: ['write action'], status: 'warning' },
          { title: 'Submit review comment batch', body: 'A pre-review agent assembled 4 suggested findings.', meta: 'awaiting decision', chips: ['review'], status: 'warning' },
        ], { span: 2 }),
        pKv('Approval card', [
          { label: 'Trigger', value: 'PR merged' },
          { label: 'Risk', value: 'External task write' },
          { label: 'Primary choices', value: 'Approve · Reject · Open details' },
          { label: 'Timeout', value: 'No auto-expire' },
        ]),
      ],
      footerNote: 'Approval gates should say exactly what will happen if the user approves.',
    },
  }),
  entry({
    slug: 'agent-steering',
    title: 'Agent steering',
    tier: 'Tier B',
    targetArea: 'AI / Run controls',
    intro: 'Run controls that let the operator steer, pause, or redirect active agent work without losing context.',
    previewLabel: 'Run steering and controls',
    whenToUse: ['Expose mid-run adjustments like pause, resume, or redirect.', 'Keep long-running automation under operator supervision.'],
    whenNotToUse: ['Do not use it for configuration that belongs in settings.', 'Do not make steering controls ambiguous or hidden behind menus.'],
    apiRows: [['controls', 'Run steering modes such as Observe, Guide, or Pause.'], ['panels', 'Run state and available steering actions.']],
    keyboard: [['Tab / Shift+Tab', 'Move between steering modes and action buttons.'], ['Enter / Space', 'Apply the focused steering mode or action.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'agent-steering',
      meta: { eyebrow: 'Relay · Runs', title: 'Agent steering', subtitle: 'Steer a run without losing context.', badges: ['pause', 'guide', 'resume'] },
      controls: [{ id: 'mode', label: 'Steering', options: ['Observe', 'Guide', 'Pause'], selected: 'Observe' }],
      panels: [
        pCallout('Observe', 'Show progress and next planned action while the agent continues autonomously.', ['Watch', 'Open details'], { when: { mode: 'Observe' }, span: 2 }),
        pCallout('Guide', 'Let the operator inject a constraint or redirect the next step before the run continues.', ['Add instruction', 'Change target'], { when: { mode: 'Guide' }, span: 2 }),
        pCallout('Pause', 'Freeze new steps, keep the current state visible, and expose safe recovery options.', ['Resume', 'Abort'], { when: { mode: 'Pause' }, span: 2 }),
        pRows('Current run', [{ title: 'Lifecycle sync review', body: 'Checking branch, PR, and task parity before the next write.', meta: '2m 14s elapsed', status: 'success' }]),
      ],
      footerNote: 'Steering controls should feel like guardrails, not like hidden debugging switches.',
    },
  }),
  entry({
    slug: 'conflict-radar',
    title: 'Conflict radar',
    tier: 'Tier B',
    targetArea: 'GitHub / Merge conflicts',
    intro: 'A conflict-radar view for spotting merge pressure, stale worktrees, and competing changes early.',
    previewLabel: 'Conflict visibility',
    whenToUse: ['Show where a PR or worktree is drifting away from its base branch.', 'Surface likely merge or submit collisions before they become failures.'],
    whenNotToUse: ['Do not fake precision when conflict confidence is low.', 'Do not hide the recovery path after showing the conflict risk.'],
    apiRows: [['metrics', 'Conflict score, stale age, and impacted files.'], ['panels', 'Hot spots, competing branches, and suggested next actions.']],
    keyboard: [['Tab / Shift+Tab', 'Move through conflict hot spots and actions.'], ['Enter / Space', 'Open the focused conflict detail or recovery action.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'conflict-radar',
      meta: { eyebrow: 'Relay · Git', title: 'Conflict radar', subtitle: 'Spot risky drift before a merge fails.', badges: ['merge risk'] },
      metrics: [{ label: 'Conflict score', value: '67', detail: 'medium' }, { label: 'Touched files', value: '9', detail: '3 hotspots' }],
      panels: [
        pRows('Hot spots', [
          { title: 'renderer/styles.css', body: 'Touched by both the PR branch and a newer develop commit.', meta: 'highest pressure', status: 'warning' },
          { title: 'renderer/app.js', body: 'One adjacent menu section changed in parallel.', meta: 'watch closely', status: 'warning' },
          { title: 'electron/main.mjs', body: 'IPC additions overlap but do not yet conflict.', meta: 'low pressure', status: 'neutral' },
        ]),
        pCallout('Suggested path', 'Rebase early, regenerate derived artifacts, and re-run the affected UI tests before submit.', ['Rebase now', 'Open diff'] ),
      ],
      footerNote: 'Conflict radar should make the next safe recovery step obvious.',
    },
  }),
  entry({
    slug: 'agent-lanes',
    title: 'Agent lanes',
    tier: 'Tier B',
    targetArea: 'Agents / Mission timeline',
    intro: 'Lane-based mission timelines that show which agent owns each phase and where work is blocked.',
    previewLabel: 'Mission lanes',
    whenToUse: ['Explain multi-agent work ownership over time.', 'Show where a handoff, wait, or block happened in the mission timeline.'],
    whenNotToUse: ['Do not use it for single-step actions.', 'Do not hide a blocked handoff inside generic status text.'],
    apiRows: [['panels', 'Lane ownership and timeline events by agent or role.'], ['metrics', 'Active lanes and blocked waits.']],
    keyboard: [['Tab / Shift+Tab', 'Move through lane cards and timeline segments.'], ['Enter / Space', 'Open details for the focused lane event.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'agent-lanes',
      meta: { eyebrow: 'Relay · Agents', title: 'Agent lanes', subtitle: 'Who owns what across the mission timeline.', badges: ['ownership'] },
      metrics: [{ label: 'Lanes', value: '4', detail: '1 blocked' }],
      panels: [
        pColumns('Mission lanes', [
          { title: 'Planner', items: ['Parsed request', 'Opened task context', 'Delegated resolve'] },
          { title: 'Reviewer', items: ['Checked diff', 'Requested one change', 'Handed back'] },
          { title: 'Resolver', items: ['Patched files', 'Ran tests', 'Waiting submit slot'] },
          { title: 'Human', items: ['Approve final push'] },
        ], { span: 2 }),
        pTimeline('Timeline', [
          { time: '10:14', title: 'Planner claimed task', detail: 'Opened the Obsidian plan and reserved the mission.', status: 'success' },
          { time: '10:21', title: 'Resolver waiting on submit slot', detail: 'No free submit lane yet.', status: 'warning' },
        ]),
      ],
      footerNote: 'Lanes help the operator answer “who owns this now?” without opening logs.',
    },
  }),
  entry({
    slug: 'flow-builder',
    title: 'Flow builder',
    tier: 'Tier B',
    targetArea: 'Agents / Auto-Pilot editor',
    intro: 'A visual flow-builder for PR Auto-Pilot rules with clear trigger, condition, and action blocks.',
    previewLabel: 'Auto-Pilot editor',
    whenToUse: ['Author or inspect automation flows visually.', 'Show rule branching without forcing raw JSON or YAML.'],
    whenNotToUse: ['Do not hide advanced validation errors.', 'Do not use the builder for tiny one-toggle settings.'],
    apiRows: [['controls', 'Mode switches for edit vs inspect.'], ['panels', 'Trigger, condition, action, and validation panels.']],
    keyboard: [['Tab / Shift+Tab', 'Move across the builder surface and property cards.'], ['Enter / Space', 'Select the focused flow block.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'flow-builder',
      meta: { eyebrow: 'Relay · Auto-Pilot', title: 'Flow builder', subtitle: 'Visual rule editing for PR automation.', badges: ['builder'] },
      controls: [{ id: 'mode', label: 'Mode', options: ['Inspect', 'Edit'], selected: 'Inspect' }],
      panels: [
        pSteps('Rule blocks', [
          { label: 'Trigger: PR merged', detail: 'Starts when GitHub transitions the PR to MERGED.', status: 'success' },
          { label: 'Condition: linked ClickUp task exists', detail: 'Skips if the PR is explicitly unassigned.', status: 'warning' },
          { label: 'Action: complete task and notify', detail: 'Writes the task status and posts the local toast.', status: 'success' },
        ], { span: 2 }),
        pKv('Block properties', [
          { label: 'Retry policy', value: 'Deterministic, no LLM' },
          { label: 'Destructive hint', value: 'false' },
          { label: 'Review mode', value: 'Operator can inspect before enable' },
        ]),
        pCallout('Edit mode', 'When editing, expose validation and dependency hints right beside the selected block.', ['Edit block', 'Duplicate'], { when: { mode: 'Edit' } }),
      ],
      footerNote: 'A flow builder should make automation safer, not more opaque.',
    },
  }),
  entry({
    slug: 'diff-timeline',
    title: 'Diff timeline',
    tier: 'Tier B',
    targetArea: 'GitHub / Review studio',
    intro: 'A diff timeline that shows how a PR evolved across pushes, comments, and resolutions.',
    previewLabel: 'Review evolution',
    whenToUse: ['Explain how a PR changed across review rounds.', 'Give reviewers historical context before they leave more comments.'],
    whenNotToUse: ['Do not replace the actual diff viewer.', 'Do not compress meaningful review history into one vague status line.'],
    apiRows: [['panels', 'Patch events, review loops, and resolution history.'], ['metrics', 'Pushes, comments, and open findings counters.']],
    keyboard: [['Tab / Shift+Tab', 'Move across timeline events.'], ['Enter / Space', 'Open the focused diff checkpoint or comment cluster.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'diff-timeline',
      meta: { eyebrow: 'Relay · Review', title: 'Diff timeline', subtitle: 'Track how a PR changed across review loops.', badges: ['history'] },
      metrics: [{ label: 'Pushes', value: '4', detail: 'since draft' }, { label: 'Open findings', value: '1', detail: 'after latest push' }],
      panels: [
        pTimeline('Timeline', [
          { time: 'Draft', title: 'Initial patch', detail: 'Added ClickUp lifecycle sync scaffolding.', status: 'success' },
          { time: 'Review 1', title: 'Bugbot requested deterministic guard', detail: 'One blocking finding opened.', status: 'warning' },
          { time: 'Push 3', title: 'Guard added', detail: 'Finding resolved after tests passed.', status: 'success' },
          { time: 'Push 4', title: 'iOS parity patch', detail: 'One follow-up comment still open.', status: 'warning' },
        ], { span: 2 }),
        pCallout('Reviewer context', 'Show what changed between checkpoints so a reviewer does not have to reconstruct the whole loop mentally.', ['Open diff checkpoint'] ),
      ],
      footerNote: 'Diff timelines should answer “what changed since I last looked?” first.',
    },
  }),

  entry({
    slug: 'usage-meter',
    title: 'Usage meter',
    tier: 'Tier C',
    targetArea: 'AI / Quotas',
    intro: 'Usage meters for quota, run windows, and rate-limit planning across Relay agents.',
    previewLabel: 'Quota and run-window planning',
    whenToUse: ['Show quota pressure before the user launches more work.', 'Explain how current agent usage affects the next available run window.'],
    whenNotToUse: ['Do not show quota with no actionable next step.', 'Do not mix different units without clear labels.'],
    apiRows: [['metrics', 'Current budget, remaining headroom, and next reset window.'], ['panels', 'Usage meters plus planning guidance.']],
    keyboard: [['Tab / Shift+Tab', 'Move through usage summaries and planning cards.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'usage-meter',
      meta: { eyebrow: 'Relay · Quotas', title: 'Usage meter', subtitle: 'Quota, windows, and rate planning.', badges: ['budget', 'tokens'] },
      metrics: [{ label: 'Today', value: '74%', detail: 'of token budget' }, { label: 'Next reset', value: '02:00', detail: 'local time' }],
      panels: [
        pMeters('Current usage', [
          { label: 'Review agents', value: '74%', percent: 74, detail: '18 of 24 review runs used' },
          { label: 'Resolve agents', value: '42%', percent: 42, detail: '8 of 19 resolve runs used' },
          { label: 'Burst limit', value: '60%', percent: 60, detail: '6 of 10 high-cost slots used' },
        ]),
        pCallout('Run-window planner', 'Defer the heaviest jobs until the next reset window if current budget is under pressure.', ['Hold deep runs', 'Open queue'] ),
      ],
      footerNote: 'Quota surfaces should help the operator make a better scheduling decision immediately.',
    },
  }),
  entry({
    slug: 'agent-ledger',
    title: 'Agent ledger',
    tier: 'Tier C',
    targetArea: 'AI / Cost tracking',
    intro: 'A ledger view for per-run agent cost, tokens, and ownership.',
    previewLabel: 'Run ledger',
    whenToUse: ['Audit what agents cost over time.', 'Compare high-cost runs with their outcomes or owners.'],
    whenNotToUse: ['Do not hide unit labels or cost sources.', 'Do not turn a ledger into a chart without preserving exact values.'],
    apiRows: [['panels', 'Ledger rows and cost summary views.'], ['metrics', 'Total cost, average per run, and highest outlier.']],
    keyboard: [['Tab / Shift+Tab', 'Move through ledger filters and rows.'], ['Enter / Space', 'Open the focused run for detail.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'agent-ledger',
      meta: { eyebrow: 'Relay · Costs', title: 'Agent ledger', subtitle: 'Exact per-run cost and token accounting.', badges: ['ledger'] },
      metrics: [{ label: 'Today', value: '$12.44', detail: '41 runs' }, { label: 'Highest run', value: '$0.91', detail: 'review synthesis' }],
      panels: [
        pRows('Ledger rows', [
          { title: 'Review synthesis · relay#517', body: 'Claude Sonnet 5.5 · 48k input / 9k output tokens.', meta: '$0.91', status: 'warning' },
          { title: 'Queue triage sweep', body: 'Gemini 2.5 Flash · 13k input / 2k output tokens.', meta: '$0.08', status: 'success' },
          { title: 'Worktree recovery recap', body: 'Claude Sonnet 5.5 · 22k input / 4k output tokens.', meta: '$0.31', status: 'neutral' },
        ], { span: 2 }),
      ],
      footerNote: 'Ledgers should optimize for exactness and scanability, not decoration.',
    },
  }),
  entry({
    slug: 'fallback-chain',
    title: 'Fallback chain',
    tier: 'Tier C',
    targetArea: 'AI / Reliability',
    intro: 'A fallback-chain pattern that explains primary, secondary, and final-safe paths when an agent run degrades.',
    previewLabel: 'Reliability fallbacks',
    whenToUse: ['Show what happens if a model, tool, or run path fails.', 'Preserve operator trust by making the fallback explicit.'],
    whenNotToUse: ['Do not pretend a fallback is equivalent when it loses capability.', 'Do not hide the final stop condition.'],
    apiRows: [['panels', 'Primary path, fallback path, and hard stop conditions.']],
    keyboard: [['Tab / Shift+Tab', 'Move through fallback stages and actions.'], ['Enter / Space', 'Open the focused fallback detail.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'fallback-chain',
      meta: { eyebrow: 'Relay · Reliability', title: 'Fallback chain', subtitle: 'Explain what happens when the primary path fails.', badges: ['fallbacks'] },
      panels: [
        pSteps('Fallback stages', [
          { label: 'Primary: Claude Sonnet 5.5', detail: 'Default path for structured review and edits.', status: 'success' },
          { label: 'Fallback: Gemini 2.5 Flash', detail: 'Used for lower-cost or lower-latency recovery.', status: 'warning' },
          { label: 'Final stop: human review required', detail: 'Escalate when the run would become unsafe or lossy.', status: 'danger' },
        ], { span: 2 }),
        pCallout('Reliability note', 'Operators should know exactly when Relay will degrade gracefully and when it will stop instead.', ['Open policy'] ),
      ],
      footerNote: 'Fallback chains should make loss of capability explicit, not hidden.',
    },
  }),
  entry({
    slug: 'agent-observability',
    title: 'Agent observability',
    tier: 'Tier C',
    targetArea: 'AI / Trace analytics',
    intro: 'Time split, trace waterfall, and cost waterfall patterns for understanding where agent runs spend time and money.',
    previewLabel: 'Trace and cost waterfalls',
    whenToUse: ['Break down a run into meaningful timing and cost slices.', 'Help operators spot the slowest or most expensive phase.'],
    whenNotToUse: ['Do not use a waterfall if exact ordering is irrelevant.', 'Do not compress multiple units into a single unlabeled bar.'],
    apiRows: [['metrics', 'Totals for time, tokens, and cost.'], ['panels', 'Time-split and cost-split panels for one run.']],
    keyboard: [['Tab / Shift+Tab', 'Move between summary cards and waterfall panels.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'agent-observability',
      meta: { eyebrow: 'Relay · Observability', title: 'Agent observability', subtitle: 'Time and cost split for one run.', badges: ['waterfall'] },
      metrics: [{ label: 'Run time', value: '4m 18s', detail: 'end to end' }, { label: 'Cost', value: '$0.74', detail: 'single run' }],
      panels: [
        pMeters('Time split', [
          { label: 'Context gathering', value: '29%', percent: 29, detail: 'fetch + parse' },
          { label: 'Model reasoning', value: '47%', percent: 47, detail: 'main synthesis' },
          { label: 'Verification', value: '24%', percent: 24, detail: 'tests + checks' },
        ]),
        pMeters('Cost waterfall', [
          { label: 'Context gathering', value: '$0.12', percent: 16, detail: 'tool-heavy' },
          { label: 'Model reasoning', value: '$0.48', percent: 65, detail: 'largest slice' },
          { label: 'Verification', value: '$0.14', percent: 19, detail: 'final checks' },
        ]),
      ],
      footerNote: 'Observability views should help users decide what to optimize next.',
    },
  }),
  entry({
    slug: 'memory-panel',
    title: 'Memory panel',
    tier: 'Tier C',
    targetArea: 'AI / Memory',
    intro: 'A memory panel for what Relay is carrying forward between sessions, runs, or follow-ups.',
    previewLabel: 'Working memory surface',
    whenToUse: ['Expose what the system remembers for continuity.', 'Let operators confirm or prune memory before it drifts.'],
    whenNotToUse: ['Do not expose sensitive memory without controls.', 'Do not mix durable facts with one-off transient hints.'],
    apiRows: [['panels', 'Fact groups, transient hints, and memory hygiene actions.']],
    keyboard: [['Tab / Shift+Tab', 'Move through memory groups and actions.'], ['Enter / Space', 'Open or clear the focused memory item.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'memory-panel',
      meta: { eyebrow: 'Relay · Memory', title: 'Memory panel', subtitle: 'What the system is carrying forward.', badges: ['memory hygiene'] },
      panels: [
        pColumns('Memory groups', [
          { title: 'Durable facts', items: ['Preferred model: Claude Sonnet 5.5', 'Target branch: develop'] },
          { title: 'Transient hints', items: ['Current PR focus: lifecycle sync', 'Latest blocker: one unresolved review note'] },
          { title: 'Actions', items: ['Pin', 'Forget', 'Refresh from source'] },
        ], { span: 2 }),
      ],
      footerNote: 'Memory panels should make it easy to see what will carry over and why.',
    },
  }),
  entry({
    slug: 'plan-vs-actual',
    title: 'Plan vs actual',
    tier: 'Tier C',
    targetArea: 'Tasks / Plans',
    intro: 'A plan-vs-actual pattern for comparing the intended path with what the agent really did.',
    previewLabel: 'Expected vs observed execution',
    whenToUse: ['Review drift between a planned implementation path and actual execution.', 'Explain why timelines or outputs diverged.'],
    whenNotToUse: ['Do not fabricate precision when a plan never existed.', 'Do not hide the actual recovery steps after drift is detected.'],
    apiRows: [['panels', 'Plan lane, actual lane, and drift summary.']],
    keyboard: [['Tab / Shift+Tab', 'Move across comparison rows and actions.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'plan-vs-actual',
      meta: { eyebrow: 'Relay · Plans', title: 'Plan vs actual', subtitle: 'Compare intended and observed execution.', badges: ['drift'] },
      panels: [
        pColumns('Comparison', [
          { title: 'Planned', items: ['Collect context', 'Patch renderer', 'Run tests', 'Push branch'] },
          { title: 'Actual', items: ['Collected context', 'Patched renderer', 'Added iOS parity', 'Paused before push'] },
        ], { span: 2 }),
        pCallout('Drift summary', 'Actual execution added an iOS parity step before push because the desktop change touched a shared flow.', ['Open timeline'] ),
      ],
      footerNote: 'Plan-vs-actual panels are most useful when they explain drift, not merely display it.',
    },
  }),
  entry({
    slug: 'agent-findings',
    title: 'Agent findings',
    tier: 'Tier C',
    targetArea: 'GitHub / Pre-review',
    intro: 'A pre-review findings pattern for surfacing likely issues before a human reviewer opens the diff.',
    previewLabel: 'Pre-review findings',
    whenToUse: ['Show likely bugs, risks, or missing tests before human review.', 'Cluster findings by severity and actionability.'],
    whenNotToUse: ['Do not pass off low-confidence speculation as a blocking bug.', 'Do not bury missing-test risk under cosmetic notes.'],
    apiRows: [['panels', 'Findings list, severity clusters, and suggested next patches.']],
    keyboard: [['Tab / Shift+Tab', 'Move through findings and suggested actions.'], ['Enter / Space', 'Open the focused finding or patch suggestion.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'agent-findings',
      meta: { eyebrow: 'Relay · Review', title: 'Agent findings', subtitle: 'Pre-review risks clustered by severity.', badges: ['pre-review'] },
      panels: [
        pRows('Findings', [
          { title: 'Medium · Missing reduced-motion fallback', body: 'The new queue animation needs a reduced-motion branch.', meta: 'UI risk', status: 'warning' },
          { title: 'Low · Test gap around empty state copy', body: 'No contract test yet for the no-results branch.', meta: 'test gap', status: 'neutral' },
          { title: 'Medium · iOS parity not updated', body: 'Desktop label changed but the SwiftUI copy still uses the old name.', meta: 'parity', status: 'warning' },
        ], { span: 2 }),
      ],
      footerNote: 'Findings surfaces should help a human reviewer focus faster, not replace the review.',
    },
  }),
  entry({
    slug: 'agent-checkpoints',
    title: 'Agent checkpoints',
    tier: 'Tier C',
    targetArea: 'Agents / Long-running tasks',
    intro: 'Checkpoint cards for long-running tasks that can be resumed, retried, or handed over cleanly.',
    previewLabel: 'Long-running checkpoints',
    whenToUse: ['Persist meaningful mid-run checkpoints for long tasks.', 'Make resume and handoff states obvious.'],
    whenNotToUse: ['Do not checkpoint trivial actions.', 'Do not hide whether a checkpoint is safe to resume from.'],
    apiRows: [['panels', 'Checkpoint cards and resume metadata.']],
    keyboard: [['Tab / Shift+Tab', 'Move through checkpoint cards and actions.'], ['Enter / Space', 'Resume or inspect the focused checkpoint.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'agent-checkpoints',
      meta: { eyebrow: 'Relay · Agents', title: 'Agent checkpoints', subtitle: 'Resume long work from explicit safe points.', badges: ['resume-safe'] },
      panels: [
        pRows('Checkpoints', [
          { title: 'Context gathered', body: 'PR, task, and worktree state captured and safe to resume.', meta: 'resume-safe', status: 'success' },
          { title: 'Patch drafted', body: 'Files edited locally; tests not run yet.', meta: 'needs verification', status: 'warning' },
          { title: 'Submit blocked', body: 'Push requires human approval before publish.', meta: 'handoff required', status: 'danger' },
        ], { span: 2 }),
      ],
      footerNote: 'Checkpoints should tell the next operator what is safe, what is pending, and what is blocked.',
    },
  }),
  entry({
    slug: 'progress-tracker',
    title: 'Progress tracker',
    tier: 'Tier C',
    targetArea: 'Settings / Environment health',
    intro: 'A progress tracker and setup-guide pattern for environment health, tool readiness, and missing prerequisites.',
    previewLabel: 'Environment readiness',
    whenToUse: ['Guide setup when a local environment or skill is partially ready.', 'Show which prerequisites are blocking work.'],
    whenNotToUse: ['Do not turn setup into a generic checklist with no status.', 'Do not hide blocking prerequisites behind collapsed copy.'],
    apiRows: [['metrics', 'Readiness summary and blocked count.'], ['panels', 'Guide steps and environment checks.']],
    keyboard: [['Tab / Shift+Tab', 'Move through setup steps and actions.'], ['Enter / Space', 'Open the focused setup action or check detail.']],
    definition: {
      type: 'affectui-pattern',
      slug: 'progress-tracker',
      meta: { eyebrow: 'Relay · Setup', title: 'Progress tracker', subtitle: 'Environment checks and setup guidance.', badges: ['health'] },
      metrics: [{ label: 'Ready', value: '5/7', detail: '2 blocked' }],
      panels: [
        pSteps('Setup guide', [
          { label: 'GitHub auth connected', detail: 'Ready for PR operations.', status: 'success' },
          { label: 'Playwright browser installed', detail: 'Ready for browser verification tests.', status: 'success' },
          { label: 'Xcode simulator available', detail: 'Still blocked on local environment setup.', status: 'warning' },
        ], { span: 2 }),
        pCallout('Next blocker', 'Install or point Relay to a working Xcode simulator target before enabling iOS verification in the same flow.', ['Open setup docs'] ),
      ],
      footerNote: 'Setup guides should make the next missing prerequisite unmissable.',
    },
  }),
]

const byTier = (tier) => entries.filter((item) => item.tier === tier)

const requestedTier = process.argv.find((arg) => arg.startsWith('--tier='))?.split('=')[1]
const writePlans = process.argv.includes('--write-plans')
const selected = requestedTier ? byTier(`Tier ${requestedTier.toUpperCase()}`) : entries

for (const item of selected) {
  writeDefinition(item)
  writeDemo(item)
  writeDoc(item)
  writeMarkdown(item)
  writeAgentInstructions(item)
  writeTest(item)
  if (writePlans) writePlan(item)
}

patchExamplesList()
console.log(`generate-margin-affectui-examples: ${selected.length} entries${writePlans ? ' + plans' : ''}`)

function writeDefinition(item) {
  const file = path.join(root, '.vitepress/theme/affectui/data', `${item.slug}.json`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(item.definition, null, 2) + '\n')
}

function writeDemo(item) {
  const file = path.join(root, '.vitepress/theme/affectui', `${componentName(item.slug)}Demo.vue`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(
    file,
    `<script setup>
import { inject, ref } from 'vue'
import MarginAffectUiPattern from './MarginAffectUiPattern.vue'
import definition from './data/${item.slug}.json'

const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAffectUiPattern :definition="definition" />
  </div>
</template>
`,
  )
}

function writeDoc(item) {
  // Page intro copy lives in margin/<slug>.md only; MarginAffectUiDoc must not repeat it.
  const file = path.join(root, '.vitepress/theme/affectui', `${componentName(item.slug)}Doc.vue`)
  const cName = componentName(item.slug)
  const installSnippet = `import definition from '../.vitepress/theme/affectui/data/${item.slug}.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition="definition" />`
  const usageSnippet = `<MarginAffectUiPattern :definition="definition" />`
  fs.writeFileSync(
    file,
    `<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import ${cName}Demo from './${cName}Demo.vue'
import definition from './data/${item.slug}.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = ${asCode(item.whenToUse)}
const whenNotToUse = ${asCode(item.whenNotToUse)}
const apiRows = ${asCode(item.apiRows)}
const keyboardRows = ${asCode(item.keyboard)}
const accessibility = ${asCode(item.accessibility)}
const motion = ${asCode(item.motion)}
const responsive = ${asCode(item.responsive)}
const aiNotes = ${asCode(item.aiNotes)}
const installSnippet = ${asCode(installSnippet)}
const usageSnippet = ${asCode(usageSnippet)}
const codeSnippet = "<MarginAffectUiPattern :definition=\\"definition\\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="${attr(item.intro)}"
    preview-label="${attr(item.previewLabel)}"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/${item.slug}.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-${item.slug}-structure"
    tabs-aria-label="${attr(item.title)}"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the ${item.title.toLowerCase()} example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <${cName}Demo />
  </MarginAffectUiDoc>
</template>
`,
  )
}

function writeMarkdown(item) {
  const cName = componentName(item.slug)
  const file = path.join(root, 'margin', `${item.slug}.md`)
  fs.writeFileSync(
    file,
    `---
pageClass: margin-scoped-guide
---

<script setup>
import ${cName}Doc from '../.vitepress/theme/affectui/${cName}Doc.vue'
</script>

# ${item.title}

${item.intro}

<${cName}Doc />

Canonical URL: \`https://templates.axeldiaz.com/margin/${item.slug}\`

<span id="mg-margin-${item.slug}" hidden aria-hidden="true"></span>
`,
  )
}

function writeAgentInstructions(item) {
  const file = path.join(root, 'margin/agent-instructions', `${item.slug}.md`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const installSnippet = `import definition from '../.vitepress/theme/affectui/data/${item.slug}.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition="definition" />`
  const usageSnippet = `<MarginAffectUiPattern :definition="definition" />`
  fs.writeFileSync(
    file,
    `# ${item.title} — agent instructions

## Preview / Code

Route: \`/margin/${item.slug}\`

Render the Margin **${item.title}** example from \`.vitepress/theme/affectui/data/${item.slug}.json\` using the shared \`MarginAffectUiPattern.vue\` surface.

## When to use

${item.whenToUse.map((line) => `- ${line}`).join('\n')}

## When not to use

${item.whenNotToUse.map((line) => `- ${line}`).join('\n')}

## Installation

\`\`\`vue
${installSnippet}
\`\`\`

## Usage

\`\`\`vue
${usageSnippet}
\`\`\`

## API reference

${item.apiRows.map(([field, role]) => `- \`${field}\`: ${role}`).join('\n')}

## Keyboard interactions

${item.keyboard.map(([shortcut, behavior]) => `- \`${shortcut}\`: ${behavior}`).join('\n')}

## Accessibility

${item.accessibility.map((line) => `- ${plain(line)}`).join('\n')}

## Motion

${item.motion.map((line) => `- ${plain(line)}`).join('\n')}

## Responsive behavior

${item.responsive.map((line) => `- ${line}`).join('\n')}

## Notes for AI

${item.aiNotes.map((line) => `- ${plain(line)}`).join('\n')}
`,
  )
}

function writeTest(item) {
  const file = path.join(root, 'tests', `${item.slug}.cjs`)
  fs.writeFileSync(
    file,
    `const verify = require('./affectui-contract-helper.cjs')\nverify(${asCode({ slug: item.slug, title: item.title, componentName: componentName(item.slug) })})\nconsole.log('${item.slug} contract verification: PASS')\n`,
  )
}

function writePlan(item) {
  const file = path.join(obsidianPlanDir, `margin-${item.slug}.md`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(
    file,
    `---
plan_contract: v1
kind: task
name: "Adopt Margin ${item.title} in Relay (${item.targetArea})"
repo: relay
base_branch: develop
branch: feat/margin-${item.slug}
template_repo: /Users/axelio/projects/templates-develop
template_slug: ${item.slug}
target_area: "${item.targetArea}"
action: implement
plan_status: ready_for_review
skill: review-template
agent: review-template
timeline: []
---

# Adopt Margin ${item.title} in Relay (\`${item.targetArea}\`)

Adopt the Margin \`${item.slug}\` component from \`/Users/axelio/projects/templates-develop/margin/${item.slug}.md\` (and \`margin/agent-instructions/${item.slug}.md\`) in Relay (\`${item.targetArea}\`).

## Requirements

- Read the Margin \`${item.slug}\` spec, Vue demo, CSS, JSON schema, and agent instructions from \`/Users/axelio/projects/templates-develop\`.
- Plan full parity across Relay Desktop (\`renderer/\`), Backend/SDK/MCP/Docs (if any contract changes), Native iOS SwiftUI (\`ios/RelayMobile/Sources/\`), \`CHANGELOG.md\` under \`## [Unreleased]\`, and tests (\`npm test\` + iOS \`xcodebuild\`).
- Respect \`var(--motion-duration)\` and \`prefers-reduced-motion: reduce\`.
- Target PR base branch: \`develop\`.
- Do NOT touch ClickUp, Slack, or Maestro triage.
`,
  )
}

function patchExamplesList() {
  const available = entries.filter((item) => fs.existsSync(path.join(root, 'margin', `${item.slug}.md`)))
  const ordered = [
    EXISTING_EXAMPLES[0],
    ...available.map((item) => [item.title, item.slug]),
    ...EXISTING_EXAMPLES.slice(1),
  ]
  const toLine = ([title, slug]) =>
    `              { text: '${title.replace(/'/g, "\\'")}', link: '/margin/${slug}' },`
  const linkOf = (line) => (line.match(/link: '([^']*)'/) || [])[1]
  const blockRe = /(          \{ text: 'Components', items: \[\n)([\s\S]*?)(\n          \]\},)/
  for (const rel of ['scripts/patch-margin-sidebar.mjs', '.vitepress/config.mts']) {
    const file = path.join(root, rel)
    const text = fs.readFileSync(file, 'utf8')
    // ROB-37: keep sidebar entries this generator does not know about (e.g. the
    // studio components promoted from Demos) instead of dropping them, then sort A-Z.
    const next = text.replace(blockRe, (_m, head, body, tail) => {
      const existing = body.split('\n').filter((l) => l.trim())
      const known = new Set(ordered.map(([, slug]) => `/margin/${slug}`))
      const kept = existing.filter((l) => linkOf(l) && !known.has(linkOf(l)))
      const merged = [...ordered.map(toLine), ...kept]
      return `${head}${merged.join('\n')}${tail}`
    })
    fs.writeFileSync(file, next)
  }
  // Sort the Components and Examples subgroups A-Z (durable alphabetical order).
  execFileSync(process.execPath, [path.join(root, 'scripts/sort-margin-sidebar-groups.mjs')], { stdio: 'inherit' })
}

function componentName(slug) {
  return `Margin${slug
    .split('/')
    .pop()
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')}`
}

function plain(value) {
  return value.replace(/<[^>]+>/g, '')
}

function attr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
}

function asCode(value) {
  if (typeof value === 'string') return JSON.stringify(value)
  return JSON.stringify(value, null, 2)
}
