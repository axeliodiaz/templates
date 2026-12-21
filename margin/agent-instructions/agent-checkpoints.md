# Agent checkpoints — agent instructions

## Preview / Code

Route: `/margin/agent-checkpoints`

Render the Margin **Agent checkpoints** example from `.vitepress/theme/agent-checkpoints/agent-checkpoints.json` using the bespoke `MarginAgentCheckpoints.vue` surface.

## When to use

- Persist meaningful mid-run checkpoints for long tasks.
- Make resume and handoff states obvious.

## When not to use

- Do not checkpoint trivial actions.
- Do not hide whether a checkpoint is safe to resume from.

## Installation

```vue
import definition from '../.vitepress/theme/agent-checkpoints/agent-checkpoints.json'
import MarginAgentCheckpoints from '../.vitepress/theme/agent-checkpoints/MarginAgentCheckpoints.vue'

import '../.vitepress/theme/margin-agent-checkpoints.css'

<MarginAgentCheckpoints :definition="definition" />
```

## Usage

```vue
<MarginAgentCheckpoints :definition="definition" @resume="handleResume" @retry="handleRetry" @handoff="handleHandoff" />
```

## API reference

- `definition`: Object prop, defaults to the bundled fixture; changes reset local state. Never mutated.
- `type`: `agent-checkpoints` discriminator, described by `AGENT_CHECKPOINTS_SCHEMA`.
- `run`: `id`, `title`, `task`, `agent`, `worktree` session metadata.
- `checkpoints[]`: unique `id`, `title`, `summary`, `state`, ISO `savedAt`, `timeLabel` with timezone, `owner`, `ref`, string-array `context`, `nextStep`, `gate`.
- Initial `state`: `resume-safe`, `needs-verification`, `handoff-required`.
- `resume`, `retry`, `handoff` events: detached `{ runId, checkpointId, checkpoint }` snapshot before transition. Resume requires `resume-safe`, retry requires `needs-verification`, handoff requires `handoff-required`.
- Resume/retry transition locally to `running` (queued in preview); handoff to `handed-over`. One action locks recovery controls until Reset preview, which restores the fixture without emitting.
- Empty checkpoints render an empty state. Actions execute no tools or tests and send nothing. Hosts must validate freshness, permission, and approval before executing intent.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through checkpoint cards and actions.
- `Enter / Space`: Activate the focused native button; selection uses `aria-pressed`. No global shortcuts. Disabled recovery actions are skipped.

## Accessibility

- Use visible labels, status text, and focus rings; do not rely on color alone.
- Keep interactive targets keyboard reachable in DOM order. Announce results in the persistent `role="status"`, `aria-live="polite"` region.
- Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset.

## Motion

- Transitions use var(--motion-duration) for state changes and become instant under prefers-reduced-motion: reduce.
- Motion should clarify selection, state, and grouping; it should never hide the underlying data.

## Responsive behavior

- Desktop surfaces can use a two-column grid when needed, but must collapse to one column below 860px.
- Panels, chips, and controls should wrap cleanly with no horizontal scrolling.

## Notes for AI


### Intelligent UI composition

Recovery controls expose saved snapshots and emit intent only — the host owns validation, persistence, and side effects.

#### Minimal composition & defaults

- Token-efficient default: `<MarginAgentCheckpoints :definition="definition" />` with bundled `agent-checkpoints.json` on the Margin token surface.
- Do not rebuild checkpoint cards, safety gates, or recovery buttons in raw HTML; extend via props/events on the library component.
- Keep `/margin/agent-checkpoints`, `AGENT_CHECKPOINTS_SCHEMA`, fixture shape, and doc copy aligned.
- Use Relay vocabulary and synthetic session metadata in fixtures; never embed credentials or private worktree contents.

#### Streaming & local state preservation

- Hosts may stream or patch `definition` as checkpoints arrive; partial lists render immediately — empty `checkpoints[]` shows the empty state with no recovery actions.
- Replacing the entire `definition` object resets selection to the first checkpoint and clears local action simulation (same as remounting).
- While `definition` reference/content is stable between host updates, preserve: `selectedId` / inspector focus, per-checkpoint local states (`running`, `handed-over`), and `actionTaken` lock until **Reset preview**.
- Reset preview restores the fixture locally and emits **no** event; do not use it as a host-level rollback API.

#### Sandboxed, host-gated actions

- Recovery buttons emit only `@resume`, `@retry`, and `@handoff` with detached `{ runId, checkpointId, checkpoint }` snapshots — no tools, tests, messages, or approvals run inside the component.
- Resume is enabled only for `resume-safe`, retry for `needs-verification`, handoff for `handoff-required`; after one action, all recovery controls lock until Reset preview.
- The host must verify snapshot freshness, operator permissions, and verification results before executing any emitted intent.
- Do not treat `retry` as a passing verification result or `handoff` as publish authorization; persist snapshots and enforce gates server-side.

- Token-efficient default: `<MarginAgentCheckpoints :definition="definition" />` with bundled `agent-checkpoints.json` on the Margin token surface.
- Do not rebuild checkpoint cards, safety gates, or recovery buttons in raw HTML; extend via props/events on the library component.
- Keep `/margin/agent-checkpoints`, `AGENT_CHECKPOINTS_SCHEMA`, fixture shape, and doc copy aligned.
- Use Relay vocabulary and synthetic session metadata in fixtures; never embed credentials or private worktree contents.

#### Streaming & local state preservation

- Hosts may stream or patch `definition` as checkpoints arrive; partial lists render immediately — empty `checkpoints[]` shows the empty state with no recovery actions.
- Replacing the entire `definition` object resets selection to the first checkpoint and clears local action simulation (same as remounting).
- While `definition` reference/content is stable between host updates, preserve: `selectedId` / inspector focus, per-checkpoint local states (`running`, `handed-over`), and `actionTaken` lock until **Reset preview**.
- Reset preview restores the fixture locally and emits **no** event; do not use it as a host-level rollback API.

#### Sandboxed, host-gated actions

- Recovery buttons emit only `@resume`, `@retry`, and `@handoff` with detached `{ runId, checkpointId, checkpoint }` snapshots — no tools, tests, messages, or approvals run inside the component.
- Resume is enabled only for `resume-safe`, retry for `needs-verification`, handoff for `handoff-required`; after one action, all recovery controls lock until Reset preview.
- The host must verify snapshot freshness, operator permissions, and verification results before executing any emitted intent.
- Do not treat `retry` as a passing verification result or `handoff` as publish authorization; persist snapshots and enforce gates server-side.

- Token-efficient default: `<MarginAgentCheckpoints :definition="definition" />` with bundled `agent-checkpoints.json` on the Margin token surface.
- Do not rebuild checkpoint cards, safety gates, or recovery buttons in raw HTML; extend via props/events on the library component.
- Keep `/margin/agent-checkpoints`, `AGENT_CHECKPOINTS_SCHEMA`, fixture shape, and doc copy aligned.
- Use Relay vocabulary and synthetic session metadata in fixtures; never embed credentials or private worktree contents.

#### Streaming & local state preservation

- Hosts may stream or patch `definition` as checkpoints arrive; partial lists render immediately — empty `checkpoints[]` shows the empty state with no recovery actions.
- Replacing the entire `definition` object resets selection to the first checkpoint and clears local action simulation (same as remounting).
- While `definition` reference/content is stable between host updates, preserve: `selectedId` / inspector focus, per-checkpoint local states (`running`, `handed-over`), and `actionTaken` lock until **Reset preview**.
- Reset preview restores the fixture locally and emits **no** event; do not use it as a host-level rollback API.

#### Sandboxed, host-gated actions

- Recovery buttons emit only `@resume`, `@retry`, and `@handoff` with detached `{ runId, checkpointId, checkpoint }` snapshots — no tools, tests, messages, or approvals run inside the component.
- Resume is enabled only for `resume-safe`, retry for `needs-verification`, handoff for `handoff-required`; after one action, all recovery controls lock until Reset preview.
- The host must verify snapshot freshness, operator permissions, and verification results before executing any emitted intent.
- Do not treat `retry` as a passing verification result or `handoff` as publish authorization; persist snapshots and enforce gates server-side.

- Keep the JSON definition and the rendered preview semantically aligned.
- Use Relay labels and realistic synthetic data: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks, and worktrees.
- Prefer deterministic copy over vague placeholder language. Retry intent is not a test result; handoff is not publish approval. Persist snapshots and enforce gates in the host.
