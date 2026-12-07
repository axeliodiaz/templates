# Agent lanes — agent instructions

## Preview / Code

Route: `/margin/agent-lanes` (canonical URL: `https://templates.axeldiaz.com/margin/agent-lanes`).
Render `.vitepress/theme/agent-lanes/MarginAgentLanes.vue` with `.vitepress/theme/agent-lanes/agent-lanes.json`. The preview uses `MarginExampleTabs` for Preview, Code, and Structure, with `AGENT_LANES_SCHEMA` from `margin-example-schemas.mjs`.

## When to use

- Explain multi-agent ownership over time and parallel review / implementation.
- Show where a handoff, wait, or block happened and who can unblock it.

## When not to use

- Single-step actions or queues without meaningful time windows.
- Nested span profiling or cost analysis; use Agent flame graph.

## Installation

```vue
import MarginAgentLanes from '../.vitepress/theme/agent-lanes/MarginAgentLanes.vue'
import definition from '../.vitepress/theme/agent-lanes/agent-lanes.json'
import '../.vitepress/theme/margin-agent-lanes.css'

<MarginAgentLanes :definition="definition" />
```

Mount within Margin tokens and `html[data-tpl='margin']`; preserve preview dark-mode injection.

## Usage

```vue
<MarginAgentLanes
  :definition="missionSnapshot"
  @select="({ laneId, phaseId }) => inspectPhase(laneId, phaseId)"
  @unblock="({ missionId, laneId, phaseId, dependsOn }) => requestUnblock({ missionId, laneId, phaseId, dependsOn })"
/>
```

All lanes / Running / Blocked filter entire lanes while retaining each matching lane's phase context. Reset view restores All lanes and the default selection. Request unblock emits intent and announces that the host must confirm; it never changes mission state. Filter fallback and reset do not emit select events. Replacing or updating the definition resets the view.

## API reference

- `definition`: Object prop, defaulting to the bundled fixture with `type: agent-lanes`.
- `mission`: `id`, `title`, `subtitle`, `worktree`, `slots` (positive integer), `ticks` (ordered ruler labels), `defaultSelectedId` (existing phase id when phases exist).
- `lanes[]`: unique `id`, `name`, `role`, `phases` array; empty arrays are supported.
- `lanes[].phases[]`: unique `id`, `title`, `status` (`completed`, `running`, `blocked`, `queued`), integer `start` and `end` with `0 ≤ start < end ≤ mission.slots`, readable `time`, `detail`; optional `dependsOn` (existing phase id) and `blocker` text.
- `dependsOn`: cross-lane ownership handoff, not a scheduling constraint on the drawn window. Validate no cycles before mounting.
- `select`: `{ laneId, phaseId }` on activation.
- `unblock`: `{ missionId, laneId, phaseId, dependsOn }` for blocked phases only. The host handles permissions, deduplication, and confirmed snapshots.
- Summary counts always derive from the full snapshot, independent of filters.

## Keyboard interactions

- `Tab / Shift+Tab`: reach filters, reset, phase buttons, and unblock action in DOM order.
- `Enter / Space`: activate the focused button.
- `ArrowLeft / ArrowRight`: wrap focus between phases in the current lane.
- `Home / End`: focus the first / last phase in that lane. Focus alone does not change selection.

## Accessibility

- Native buttons expose `aria-pressed`; phase labels include owner, title, status, and time.
- Label lane groups and selected details. Show explicit status text and dashed queued borders.
- Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset.
- Announce selection, reset, and requests in a polite, atomic `role="status"` region without moving focus.

## Motion

- Border and fill transitions use `var(--motion-duration)` with a fallback.
- Disable transitions under `prefers-reduced-motion: reduce`; no autoplay or animated progress.

## Responsive behavior

- Below 860px, move details below the timeline.
- Below 560px, replace positional tracks with vertical phase lists and visible time labels; wrap controls, use 44px targets, avoid horizontal scrolling.

## Notes for AI

- Keep component, JSON fixture, and `AGENT_LANES_SCHEMA` synchronized.
- Preserve realistic Relay synthetic ownership: Planner / Maestro, Reviewer / Sessions, Resolver / worktree, Human / approval, and PR Auto-Pilot.
- Never infer unblock success or perform a push from the preview. Handle no matching lanes and empty snapshots without stale details.
