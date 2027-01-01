export const ORCHESTRATION_SCHEMA = [
  { field: 'type', role: 'Discriminator `orchestration`.' },
  { field: 'run', role: 'Run tree: nodes, edges, usage, events, capabilities.' },
  { field: 'labels', role: 'Status copy for a11y and UI.' },
]
export const CREW_SCHEMA = [
  { field: 'type', role: 'Discriminator `crew`.' },
  { field: 'projects', role: 'Agent trees (id, children, tools, tokens, cost).' },
  { field: 'handoffs', role: 'Connector geometry between agents.' },
  { field: 'stepCount', role: 'Autoplay step count for demo script.' },
]
export const TICKET_SCHEMA = [
  { field: 'type', role: 'Discriminator `ticket`.' },
  { field: 'ticket', role: 'Payment row: amount, status, method, reference.' },
  { field: 'autoExplore', role: 'Guided tour script (ms + action).' },
]
export const TOAST_SCHEMA = [
  { field: 'type', role: 'Discriminator `toast`.' },
  { field: 'samples', role: 'Named toast payloads (tone, title, visual, actions).' },
  { field: 'sequence', role: 'Reference play-order ids for the demo.' },
]
export const EMAIL_SCHEMA = [
  { field: 'type', role: 'Discriminator `email`.' },
  { field: 'messages', role: 'Transactional templates (subject, body, CTA).' },
  { field: 'defaultId', role: 'Initial selected message id.' },
]
export const ROUTER_SCHEMA = [
  { field: 'type', role: 'Discriminator `router`.' },
  { field: 'queues', role: 'Target queues (billing, tech, sales, human).' },
  { field: 'scenarios', role: 'Intake items with classification + confidence.' },
  { field: 'seedQueueItems', role: 'Backlog samples per queue.' },
]
export const GIT_GRAPH_SCHEMA = [
  { field: 'type', role: 'Discriminator `git-graph`.' },
  { field: 'meta', role: 'Branch and target ref labels.' },
  { field: 'commits', role: 'Initial and squashed commit rows.' },
  { field: 'checks', role: 'CI check definitions for PR footer.' },
  { field: 'galleryStates', role: 'Static reference-frame ids.' },
]
export const PRL_SCHEMA = [
  { field: 'type', role: 'Discriminator `lifecycle`.' },
  { field: 'phases', role: 'Track nodes, lanes, loops, panels — see PR lifecycle doc.' },
]
export const FLAME_GRAPH_SCHEMA = [
  { field: 'type', role: 'Discriminator `flame-graph`.' },
  { field: 'run', role: 'Run header summary, metric axes, playhead, and initial focus.' },
  { field: 'spans', role: 'Ordered span records (id, parentId, kind, depth, timing, tokens, cost).' },
]
export const PROMPT_LIBRARY_SCHEMA = [
  { field: 'type', role: 'Discriminator `prompt-library`.' },
  { field: 'library.filters', role: 'Segmented categories for the playbook rail (All, PR Auto-Pilot, ClickUp, Worktrees).' },
  { field: 'library.playbooks', role: 'Prompt definitions with category, summary, tags, template text, and variables.' },
  { field: 'library.playbooks[].variables', role: 'Inline `{{variable}}` slots with label, required flag, and example value.' },
]
export const AFFECT_UI_PATTERN_SCHEMA = [
  { field: 'type', role: 'Discriminator `affectui-pattern`.' },
  { field: 'meta', role: 'Eyebrow, title, subtitle, and badge copy for the preview header.' },
  { field: 'controls', role: 'Optional segmented toggles or filters shown above the surface.' },
  { field: 'metrics', role: 'Top-line KPI cards or summary counters.' },
  { field: 'panels', role: 'Panel definitions rendered as rows, stats, meters, steps, timelines, columns, key/value lists, or empty states.' },
  { field: 'footerNote', role: 'Short explanatory note below the preview.' },
]
export const MEMORY_PANEL_SCHEMA = [
  { field: 'type', role: 'Discriminator `memory-panel`.' },
  { field: 'memory.title', role: 'Memory panel heading.' },
  { field: 'memory.subtitle', role: 'Continuity description.' },
  { field: 'memory.workspace', role: 'Workspace scope label.' },
  { field: 'memory.items', role: 'Memory records; unique id, group (Durable facts or Transient hints), title, value, source, capturedAt, retention, reason, pinned, reviewed.' },
]
export const PLAN_VS_ACTUAL_SCHEMA = [
  { field: 'type', role: 'Discriminator `plan-vs-actual`.' },
  { field: 'run', role: 'Synthetic run: title, task, session, worktree, state, summary, nextAction.' },
  { field: 'steps', role: 'Ordered aligned records with unique id, status, planned, actual, reason, evidence.' },
  { field: 'steps[].status', role: 'matched, added, skipped, or pending; every non-matched record counts as drift.' },
  { field: 'steps[].planned', role: 'Original title and minutes budget, or null for an added step.' },
  { field: 'steps[].actual', role: 'Observed title, minutes effort and at (display time), or null for skipped/pending steps.' },
]
export const FALLBACK_CHAIN_SCHEMA = [
  { field: 'type', role: 'Discriminator `fallback-chain`.' },
  { field: 'meta', role: 'Relay reliability header: eyebrow, title, subtitle.' },
  { field: 'run', role: 'Synthetic run id, task, worktree, context, defaultScenario.' },
  { field: 'stages', role: 'Ordered primary, secondary, final-safe policies: id, label, target, purpose, capabilities, limitation, budget.' },
  { field: 'scenarios', role: 'Named simulations: id, label, outcomes and reasons aligned by stage index. Terminal success or stopped ends execution.' },
]
export const PROGRESS_TRACKER_SCHEMA = [
  { field: 'type', role: 'Discriminator `progress-tracker`.' },
  { field: 'environment.id', role: 'Stable environment identifier for complete and reset events.' },
  { field: 'environment.title', role: 'Visible setup guide heading.' },
  { field: 'environment.subtitle', role: 'Workspace context; use synthetic data in examples.' },
  { field: 'environment.checks', role: 'Ordered prerequisites with unique id, label, tool, detail, instruction, readyDetail and usedBy.' },
  { field: 'environment.checks[].status', role: 'Initial state: ready, blocked or pending. Readiness is derived from these states.' },
  { field: 'environment.checks[].result', role: 'Deterministic recheck result for pending items: ready or blocked.' },
]
export const AGENT_FINDINGS_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-findings`.' },
  { field: 'review', role: 'Synthetic scan context: title, repository, pullRequest, headSha, agent, scope.' },
  { field: 'findings', role: 'Ordered findings with unique id, severity (High/Medium/Low), status (Open/Acknowledged/Dismissed), title, file, line, category, confidence (0–100), summary, evidence, reason, suggestion.' },
]
export const THINKING_STATE_SCHEMA = [
  { field: 'type', role: 'Discriminator `thinking-state`.' },
  { field: 'run.id', role: 'Stable session id included in change events.' },
  { field: 'run.eyebrow', role: 'Relay surface label.' },
  { field: 'run.title', role: 'Operator investigation question.' },
  { field: 'run.context', role: 'Synthetic session, repository, and worktree context.' },
  { field: 'run.initialStep', role: 'Zero-based initial checkpoint, clamped to available steps.' },
  { field: 'run.steps', role: 'Ordered snapshots: id, title, elapsed, progress (0–100), confidence (0–100), risk (Low or Review required), summary, hypotheses.' },
  { field: 'run.steps[].hypotheses', role: 'Evidence records: unique id, title, status (Checking, Supported, Ruled out, Needs review), evidence.' },
]
export const AGENT_LEDGER_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-ledger`.' },
  { field: 'ledger.date', role: 'Snapshot date in YYYY-MM-DD format; timestamps are UTC.' },
  { field: 'ledger.subtitle', role: 'Visible description of the ledger.' },
  { field: 'ledger.costSource', role: 'Source, currency, and exclusions for reported costs.' },
  { field: 'ledger.runs', role: 'Run records with unique id, title, project, owner, workflow, model, inputTokens, outputTokens, costUsd, status, outcome, worktree, and startedAt.' },
  { field: 'ledger.runs[].status', role: 'Completed, Failed, or Running. Running costs are provisional.' },
  { field: 'ledger.runs[].costUsd', role: 'Nonnegative reported USD amount; never inferred from tokens.' },
  { field: 'ledger.runs[].startedAt', role: 'ISO 8601 UTC timestamp, used for newest-first ordering.' },
]
export const AGENT_CHECKPOINTS_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-checkpoints`.' },
  { field: 'run', role: 'Relay session metadata: id, title, task, agent, worktree.' },
  { field: 'checkpoints', role: 'Ordered snapshots: id, title, summary, state, savedAt, timeLabel, owner, ref, context, nextStep, gate.' },
  { field: 'checkpoints[].state', role: 'Initial: resume-safe, needs-verification, handoff-required. Local: running, handed-over.' },
  { field: 'checkpoints[].context', role: 'Captured context as a string array; nextStep and gate explain pending work and recovery restrictions.' },
]
export const AGENT_ACTIVITY_LOG_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-activity-log`.' },
  { field: 'title', role: 'Header label; default Activity.' },
  { field: 'task', role: 'Run label beside the title.' },
  { field: 'empty', role: 'Empty state copy; default Nothing happened yet.' },
  { field: 'agents[]', role: 'id, name, optional color and person flag for pixel marks.' },
  { field: 'entries[]', role: 'Append-only rows: id, kind, agent?, action, chip?, after?, quote?, badge?, status?, answer?, at?, group?, thread? (lane id), merges? (thread ids joining on a main row).' },
]
export const FLOW_BUILDER_SCHEMA = [
  { field: 'type', role: 'Discriminator `flow-builder`.' },
  { field: 'meta', role: 'Header eyebrow, title, and subtitle.' },
  { field: 'flow', role: 'Draft id, name, repo, and ordered blocks. Fixed trigger → condition → action topology.' },
  { field: 'flow.blocks', role: 'Exactly three blocks: id equals kind (trigger, condition, action), editable label and operation value.' },
  { field: 'options', role: 'Operation catalogs keyed by block kind; each entry has value, label, detail.' },
  { field: 'scenarios', role: 'Synthetic events with unique id, label, pr, event, taskLinked, checksPassed.' },
]
export const USAGE_METER_SCHEMA = [
  { field: 'type', role: 'Discriminator `usage-meter`.' },
  { field: 'title', role: 'Visible quota header.' },
  { field: 'subtitle', role: 'Run-window planning context.' },
  { field: 'windows', role: 'Quota windows with unique id, label, unit, used ≥ 0, limit > 0, reset text, and warningAt ratio (0–1); numbers must be finite.' },
  { field: 'agents', role: 'Agents with unique id, label, detail, and positive finite costs per run keyed by every window id.' },
]
export const DIFF_TIMELINE_SCHEMA = [
  { field: 'type', role: 'Discriminator `diff-timeline`.' },
  { field: 'meta', role: 'Review header: eyebrow, title, subtitle, repo, pr, prTitle, base, branch, day.' },
  { field: 'events', role: 'Chronological records: unique id, kind (push/comment/resolution), time, datetime (UTC), actor, title, detail, commit.' },
  { field: 'events[].files', role: 'Push excerpts: path and lines with kind (context/add/remove) and text. Relative to the previous checkpoint.' },
  { field: 'events[].path', role: 'Comment source location, including line number.' },
  { field: 'events[].commentId', role: 'Resolution target: an earlier comment id. Seeds local resolved state.' },
  { field: 'defaultEventId', role: 'Initial selection; falls back to the first visible event when missing or invalid.' },
  { field: 'footerNote', role: 'Reviewer guidance below the live selection notice.' },
]
export const AGENT_OBSERVABILITY_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-observability`.' },
  { field: 'runs', role: 'Synthetic sessions; empty array renders an empty state.' },
  { field: 'runs[].id', role: 'Unique stable run id.' },
  { field: 'runs[].title', role: 'Session picker label.' },
  { field: 'runs[].status', role: 'Visible run status.' },
  { field: 'runs[].context', role: 'Relay worktree and session context.' },
  { field: 'runs[].durationMs', role: 'Positive end-to-end elapsed milliseconds.' },
  { field: 'runs[].spans', role: 'Chronological, non-overlapping leaf spans that partition run time; ids unique per run.' },
  { field: 'runs[].spans[].id', role: 'Stable span id for select-span payload.' },
  { field: 'runs[].spans[].name', role: 'Visible step name.' },
  { field: 'runs[].spans[].phase', role: 'Phase label for filtering and time split.' },
  { field: 'runs[].spans[].kind', role: 'Tool or model label.' },
  { field: 'runs[].spans[].startMs', role: 'Non-negative run-relative offset.' },
  { field: 'runs[].spans[].durationMs', role: 'Non-negative elapsed duration.' },
  { field: 'runs[].spans[].costUsd', role: 'Non-negative incremental USD cost; never a cumulative value.' },
  { field: 'runs[].spans[].tokens', role: 'Non-negative integer token count.' },
  { field: 'runs[].spans[].detail', role: 'Explanation shown on selection.' },
  { field: 'runs[].spans[].status', role: 'Text status; never communicated by color alone.' },
]
export const TOASTER_STACK_SCHEMA = [
  { field: 'type', role: 'Discriminator `toaster-stack`.' },
  { field: 'stack.title', role: 'Notification stack heading.' },
  { field: 'stack.subtitle', role: 'Short Relay context.' },
  { field: 'stack.maxVisible', role: 'Positive integer capacity; full stacks retain existing feedback.' },
  { field: 'stack.actions', role: 'Unique id, label, context, pending, success, failure, and detail copy.' },
  { field: 'stack.initial', role: 'Unique id/status snapshots referencing actions, with success or failure status.' },
]
export const AGENT_STEERING_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-steering`.' },
  { field: 'meta', role: 'Header eyebrow, title, and subtitle.' },
  { field: 'run', role: 'Run identity, status (running | paused), checkpoint, currentAction, nextAction, elapsed, agent, queue, repository, worktree, and retained context.' },
  { field: 'suggestions', role: 'Instruction presets with id, label, and instruction (1–600 characters).' },
  { field: 'history', role: 'Initial ordered checkpoint records with unique id, title, and detail.' },
]
export const CONFLICT_RADAR_SCHEMA = [
  { field: 'type', role: 'Discriminator `conflict-radar`.' },
  { field: 'radar.repository', role: 'Repository label.' },
  { field: 'radar.baseBranch', role: 'Target Git branch for recovery requests.' },
  { field: 'radar.snapshot', role: 'Synthetic snapshot label; no live polling.' },
  { field: 'radar.staleAfterHours', role: 'Inclusive staleness threshold in hours.' },
  { field: 'radar.pairs', role: 'Pairs with unique id, risk (high/watch/low), branch, competingBranch, owner, worktree, behind, ageHours, summary, files, recovery.' },
  { field: 'radar.pairs[].files', role: 'Shared file records with path and evidence detail.' },
]
export const AGENT_LANES_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-lanes`.' },
  { field: 'mission', role: 'id, title, subtitle, worktree, slots (positive integer), ticks (ordered labels), defaultSelectedId.' },
  { field: 'lanes', role: 'Ordered ownership rows with unique id, name, role, and phases.' },
  { field: 'lanes[].phases', role: 'Unique id, title, status (completed, running, blocked, queued), start/end integer slots, time, detail; optional dependsOn phase id and blocker text. Start is inclusive, end exclusive; 0 ≤ start < end ≤ mission.slots.' },
]
export const HOVER_CARD_SCHEMA = [
  { field: 'type', role: 'Discriminator `hover-card`.' },
  { field: 'title', role: 'Related PR section heading.' },
  { field: 'subtitle', role: 'Guidance for inspecting PR context.' },
  { field: 'pullRequests', role: 'Synthetic PR records: id, number, repository, title, summary, state, author, updated, branch, base, worktree, additions, deletions, approvals, unresolvedNotes, checks.' },
  { field: 'pullRequests[].checks', role: 'Unique name and state: Passed, Running, Failed, or Queued.' },
]
export const SEGMENTED_CONTROL_SCHEMA = [
  { field: 'type', role: 'Discriminator `segmented-control`.' },
  { field: 'meta', role: 'Preview eyebrow, title, and subtitle.' },
  { field: 'groups', role: 'Independent groups with unique id, label, description, selected option id, and options.' },
  { field: 'groups[].options', role: 'Unique id, label, optional glyph/count/disabled, and local panel title, summary, items.' },
  { field: 'footerNote', role: 'Synthetic-data notice below the examples.' },
]
export const MESSAGE_ACTIONS_SCHEMA = [
  { field: 'type', role: 'Discriminator `message-actions`.' },
  { field: 'slug', role: 'Canonical route slug `message-actions`.' },
  { field: 'session', role: 'Relay session title, context, and worktree.' },
  { field: 'message.id', role: 'Stable message identity included in all event payloads.' },
  { field: 'message.author', role: 'Assistant name.' },
  { field: 'message.model', role: 'Agent label.' },
  { field: 'message.time', role: 'Display time for this synthetic response.' },
  { field: 'message.status', role: '`complete` or `streaming`; only complete enables message actions.' },
  { field: 'message.body', role: 'Plain-text assistant response.' },
  { field: 'message.code', role: 'Code id, filename, language, positive integer previewLines, and original text.' },
  { field: 'message.followUp', role: 'Draft text emitted by insert; never executed or sent.' },
  { field: 'footerNote', role: 'Guidance on surfacing relevant actions.' },
]
export const EMPTY_STATE_SCHEMA = [
  { field: 'type', role: 'Discriminator `empty-state`.' },
  { field: 'scenarios', role: 'Ordered first-use, no-results, and cleared records: id, number, label, surface, context, title, detail, icon, reason, guidance, resultTitle, initialQuery, initialFilters, primary, secondary, items.' },
  { field: 'scenarios[].primary / secondary', role: 'Action id and label. IDs: start-session, open-history, clear-filters, edit-menu, open-queue, view-hoy.' },
  { field: 'scenarios[].items', role: 'Synthetic result rows with id, title, detail, status, owner; search matches title and detail.' },
  { field: 'newSession', role: 'Synthetic row shown by start-session (id, title, detail, status, owner).' },
  { field: 'footerNote', role: 'Guidance below the local preview.' },
]
export const NUMBER_TICKER_SCHEMA = [
  { field: 'type', role: 'Discriminator `number-ticker`.' },
  { field: 'meta', role: 'Header eyebrow, title, subtitle.' },
  { field: 'metrics', role: 'Unique id, label, detail and optional positive integer capacity.' },
  { field: 'snapshots', role: 'Ordered id, label, reason and values keyed by metric id; nonnegative safe integers within capacity.' },
]
export const TOOL_CALL_CARDS_SCHEMA = [
  { field: 'type', role: 'Discriminator `tool-call-cards`.' },
  { field: 'meta', role: 'Activity title and subtitle.' },
  { field: 'session', role: 'Synthetic session id, label, and worktree context.' },
  { field: 'groups', role: 'Ordered groups with unique id, title, and calls.' },
  { field: 'groups[].calls[]', role: 'Unique id, name, description, status (queued/running/success/failed), latencyMs (number or null), source (provider/context), input, output.' },
  { field: 'footerNote', role: 'Synthetic-data and timing explanation.' },
]
export const AUTONOMY_DIAL_SCHEMA = [
  { field: 'type', role: 'Discriminator `autonomy-dial`.' },
  { field: 'run', role: 'Synthetic PR context: id, repository, pr, title, worktree, rulesEnabled, checks.' },
  { field: 'modes', role: 'Ordered dry-run, assisted, live records: id, label, tagline, summary, actions, warning.' },
  { field: 'modes[].actions', role: 'Permission rows with label and policy for the selected mode.' },
  { field: 'guardrails', role: 'Non-empty safeguards: id, label, passed boolean, detail. All must pass to apply Live.' },
]
export const AGENT_QUEUE_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-queue`.' },
  { field: 'queue.title', role: 'Maestro queue heading.' },
  { field: 'queue.subtitle', role: 'FIFO and capacity description.' },
  { field: 'queue.concurrency', role: 'Initial slot count; integer from 1 to maxConcurrency.' },
  { field: 'queue.maxConcurrency', role: 'Maximum selectable Auto-Worker capacity.' },
  { field: 'queue.paused', role: 'Initial dispatch pause state; does not cancel running work.' },
  { field: 'queue.jobs', role: 'FIFO ordered records: unique id, title, project, reference, kind, status, slot, optional reason. Running slots are unique integers within capacity; other slots are null.' },
]
export const FILTER_MENU_SCHEMA = [
  { field: 'type', role: 'Discriminator `filter-menu`.' },
  { field: 'meta', role: 'Header eyebrow, title and subtitle.' },
  { field: 'groups', role: 'Status, owner and source groups: key, label, options with unique string/null value and label. Null means unrestricted.' },
  { field: 'initialFilters', role: 'Initial group values; omitted keys or null mean unrestricted.' },
  { field: 'items', role: 'Synthetic tasks with unique id, title, context, status, owner and source matching the group options.' },
  { field: 'footerNote', role: 'Persistent preview explanation.' },
]
export const MODEL_PICKER_SCHEMA = [
  { field: 'type', role: 'Discriminator `model-picker`.' },
  { field: 'picker.title', role: 'Visible picker heading.' },
  { field: 'picker.subtitle', role: 'Visible introduction.' },
  { field: 'picker.defaultModelId', role: 'Available initial model ID in defaultProfile; already applied.' },
  { field: 'picker.defaultProfile', role: 'Initial task profile from profiles.' },
  { field: 'picker.profiles', role: 'Ordered native radio options: Fast, Balanced, Deep.' },
  { field: 'picker.models', role: 'Unique id, name, profile, summary, speed, quality, cost, context, useCase, available. Synthetic comparison strings; unavailable models cannot be applied.' },
]
export const RUNNING_NOW_SCHEMA = [
  { field: 'type', role: 'Discriminator `running-now`.' },
  { field: 'run.id', role: 'Stable run identifier used in event payloads.' },
  { field: 'run.title', role: 'One highlighted background job.' },
  { field: 'run.repository', role: 'Relay repository name.' },
  { field: 'run.branch', role: 'Worktree branch name.' },
  { field: 'run.worker', role: 'Worker and workflow display label.' },
  { field: 'run.elapsed', role: 'Fixed synthetic elapsed display string.' },
  { field: 'run.status', role: 'running | paused | blocked | completed | idle.' },
  { field: 'run.completedSteps', role: 'Integer from zero through steps.length.' },
  { field: 'run.steps', role: 'Ordered array of step label strings.' },
  { field: 'run.blockedReason', role: 'Visible explanation in blocked state.' },
  { field: 'activeJobs', role: 'Synthetic queue context metadata; not a live counter.' },
]
export const APPROVAL_GATES_SCHEMA = [
  { field: 'type', role: 'Discriminator `approval-gates`.' },
  { field: 'meta', role: 'Header eyebrow, title, and subtitle.' },
  { field: 'requests', role: 'Approval requests with unique id, immutable revision, title, source, requestedBy, requestedAt, risk, target, action, consequence, summary, checks, evidence, status, and note.' },
  { field: 'requests[].checks', role: 'Prerequisites: label and passed boolean. Every check must pass before approval.' },
  { field: 'requests[].status', role: 'pending, approved, rejected, or changes-requested. Decided requests are locked.' },
  { field: 'requests[].note', role: 'Decision reason; mandatory for rejected and changes-requested states.' },
]
export const WORKFLOW_RUN_TIMELINE_SCHEMA = [
  { field: 'type', role: 'Discriminator `workflow-run-timeline`.' },
  { field: 'meta', role: 'Automation eyebrow, title, subtitle, and automationId.' },
  { field: 'from / to / now', role: 'Default UTC epoch-ms range boundaries and controlled clock timestamp; liveRange supplies an under-24h live preset.' },
  { field: 'labels', role: 'Legend labels for the seven phase kinds: trigger, lookup, agent, approval, action, wait, record.' },
  { field: 'runs', role: 'Ordered WorkflowRun records with unique id, label, optional subject, status (completed | running | needs-you | failed | scheduled), optional scheduled boolean, optional until timestamp, and phases[].' },
  { field: 'runs[].phases', role: 'Ordered phase segments with unique id, kind, label, start, optional end, status, and optional note.' },
]
export const AI_ANSWER_SCHEMA = [
  { field: 'type', role: 'Discriminator `ai-answer`.' },
  { field: 'meta', role: 'Preview metadata: eyebrow, title, and subtitle.' },
  { field: 'question', role: 'Primary user prompt rendered above the source cards.' },
  { field: 'sources', role: 'Consulted sources with unique id, name, title, subtitle, snippet, optional href, icon, and domain.' },
  { field: 'answer', role: 'Structured prose with blank-line paragraphs, "- " bullets, **bold**, and 1-based [n] / [n,m] citations.' },
  { field: 'feedbackReasons', role: 'Selectable reason options shown when thumbs down opens the negative feedback panel.' },
  { field: 'followUps', role: 'Clickable related questions rendered below the finished answer.' },
  { field: 'followUpAnswers', role: 'Deterministic synthetic follow-up responses keyed by follow-up prompt text.' },
]
export const CITED_ANSWER_SCHEMA = [
  { field: 'type', role: 'Discriminator `cited-answer`.' },
  { field: 'meta', role: 'Preview metadata: eyebrow, title, and subtitle.' },
  { field: 'pagesRead', role: 'Pages read while searching, shown in the head as "3 sources · 12 pages read".' },
  { field: 'action', role: 'Optional tray button, e.g. { label: "Follow up" }. Pass null to hide it.' },
  { field: 'sources', role: 'Cited sources numbered in this order: { id, site, title, url?, date?, quote?, highlight?, icon?, tone? }.' },
  { field: 'overflowSources', role: 'Extra sources used by the +N preview variant.' },
  { field: 'segments', role: 'Answer in order: { text, cite?, paragraph? }. cite lists source ids; paragraph starts a new paragraph.' },
]
export const CHAT_COMPOSER_SCHEMA = [
  { field: 'type', role: 'Discriminator `chat-composer`.' },
  { field: 'meta', role: 'Preview metadata: eyebrow, title, and subtitle.' },
  { field: 'placeholder', role: 'Placeholder string displayed inside the auto-expanding prompt textarea.' },
  { field: 'approval', role: 'Initial approval mode: `ask` (Request approval), `auto` (Approve for me), or `full` (Full access).' },
  { field: 'approvalModes', role: 'Ordered approval entries with id, label, description, and optional danger flag.' },
  { field: 'models', role: 'Selectable models with unique id, name, logo key, and optional description; first entry is default.' },
  { field: 'attachItems', role: 'Plus-menu actions (files, claude, folder, goal, plan checkbox, skill, draw, documents, pdf) with id, label, optional description, icon, and section.' },
  { field: 'dictation', role: 'Synthetic transcript streamed word by word from gray to dark while recording.' },
  { field: 'folders', role: 'Workspace directories offered in the bottom-left "Work in a folder" picker; an empty list omits it.' },
  { field: 'apps', role: 'Connected-tool entries (id, name, logo, description); the first three render their marks in the tray row.' },
  { field: 'connectedApps', role: 'Array of initially connected app ids (default gmail) toggled via checkbox menu items.' },
  { field: 'tray', role: 'Whether the recessed bottom tray (folder + apps) is visible; when false, app toggles move into the plus menu.' },
]
export const KPI_BOARD_SCHEMA = [
  { field: 'type', role: 'Discriminator `kpi-board`.' },
  { field: 'meta', role: 'Preview metadata: eyebrow, title, and subtitle.' },
  { field: 'title', role: 'Dashboard heading rendered on the left of the top bar.' },
  { field: 'ranges', role: 'Date range options ({ id, label }) powering the top-right combobox.' },
  { field: 'segments', role: 'Optional overview-only segment filter options ({ id, label }).' },
  { field: 'data[rangeId].dates', role: 'Ordered period labels matching the point count of that range (e.g. 7 days, 30 days, 13 weeks).' },
  { field: 'data[rangeId].stats', role: 'Three headline trend cards: { id, label, format, previous, lowerIsBetter?, series[] }.' },
  { field: 'data[rangeId].overview', role: 'Period-comparison overview chart with segments[segmentId] providing series[], previousSeries[], and previous.' },
  { field: 'data[rangeId].focus', role: 'Focus product card: { name, subtitle, label, unit, unitOne?, previous, series[] }.' },
]
export const LIVE_SESSION_SCHEMA = [
  { field: 'type', role: 'Discriminator `live-session`.' },
  { field: 'task', role: 'Session title and accessible region label.' },
  { field: 'agents', role: 'StreamAgent records: unique id, name, optional model and avatar; reserved id `you` for the operator.' },
  { field: 'messages', role: 'StreamMessage records: id, from, to, kind (message | handoff | question), text, optional at, replyTo, attachments, details.' },
  { field: 'steps', role: 'SessionStep plan: id, title, agent id or `you`, status (pending | active | done), optional duration and startedAt.' },
  { field: 'status / startedAt / live / maxHeight', role: 'Plan status, session start, live-follow flag, and narrow-layout stream height.' },
  { field: 'context', role: 'Optional shared context: parts[] with id, label, tokens; limit; optional model name.' },
  { field: 'demoScript', role: 'Synthetic autoplay timeline for documentation previews only.' },
]
export const AGENTS_SCREEN_SCHEMA = [
  { field: 'type', role: 'Discriminator `agents-screen`.' },
  { field: 'workspace / owner', role: 'Chrome labels for the shared agent workspace.' },
  { field: 'agents[]', role: 'Roster records: id, name, role, color, model, status, doing, runs, cost, daily, skills, apps, recent.' },
  { field: 'defaultView / defaultOpen', role: 'Initial grid or list, and the agent open on the right.' },
]
export const AGENT_TASKS_SCREEN_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-tasks-screen`.' },
  { field: 'projects / tasks[]', role: 'Grouped work: title, project, statusText, steps, asks, artifacts, history, decided.' },
  { field: 'defaultTab / defaultSelected', role: 'Active or Done, and the task open on the right.' },
]
export const AGENT_SKILLS_SCREEN_SCHEMA = [
  { field: 'type', role: 'Discriminator `agent-skills-screen`.' },
  { field: 'skills[]', role: 'Installed and discover skills: category, source, enabled, uses, triggers, steps, needs, daily.' },
  { field: 'defaultSelected', role: 'Skill open on the right when the screen starts.' },
]
