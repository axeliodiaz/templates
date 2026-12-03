# Agent queue — agent instructions

## Preview / Code

Route: `/margin/agent-queue`. Render `.vitepress/theme/agent-queue/MarginAgentQueue.vue` with `.vitepress/theme/agent-queue/agent-queue.json`. The doc uses MarginExampleTabs, MarginGuidePreview, and MarginAgentQueueDemo.

## When to use

- Show Maestro FIFO work, running Auto-Workers, blocked jobs, and available capacity.
- Explain slot pressure across PR Auto-Pilot, ClickUp, General Tasks, Sessions, Hoy, and worktrees.

## When not to use

- Use a separate audit view for durable execution history.
- Use a scheduler for priorities, dependencies, and per-lane quotas.

## Installation

```vue
import MarginAgentQueue from '../.vitepress/theme/agent-queue/MarginAgentQueue.vue'
import definition from '../.vitepress/theme/agent-queue/agent-queue.json'
import '../.vitepress/theme/margin-agent-queue.css'

<MarginAgentQueue :definition="definition" />
```

Load Margin tokens on `html[data-tpl='margin']`. Component CSS is scoped to `.mg-aq`.

## Usage

```vue
<MarginAgentQueue :definition="definition" theme="margin" @change="handleQueueChange" />
```

Dispatch next claims the oldest ready job into the first free slot. Pause prevents dispatch; running jobs can complete. Retry appends blocked work to the FIFO tail. Concurrency cannot shrink past any occupied slot. Reset preview restores the fixture. All actions are local and manual.

## API reference

- `definition`: Object, defaults to agent-queue.json. Changes reset the simulation.
- `theme`: String, default `margin`; exposed as a data attribute.
- `queue.title`, `queue.subtitle`: heading and explanatory copy.
- `queue.concurrency`: initial integer slot count from 1 to `queue.maxConcurrency`.
- `queue.maxConcurrency`: positive integer maximum slot count.
- `queue.paused`: initial Boolean dispatch state.
- `queue.jobs`: array whose order defines ready FIFO. Each record has unique `id`, `title`, `project`, `reference`, `kind` (`review` or `resolve`), `status` (`queued`, `running`, `blocked`, `completed`), `slot`, optional `reason`.
- Running slots are unique integers from 1 to concurrency; other jobs have `slot: null`.
- `change`: detached `{ action, jobId, jobs, concurrency, paused }` snapshot. Actions: `dispatch`, `complete`, `retry`, `pause`, `concurrency`, `reset`. `jobId` is null for queue-wide actions.
- Schema export: `AGENT_QUEUE_SCHEMA` in margin-example-schemas.mjs.

## Keyboard interactions

- Tab / Shift+Tab traverses native controls in DOM order.
- Enter / Space activates buttons; Arrow keys operate the native Concurrency select.
- Filters use grouped toggle buttons, not a tablist. No global shortcuts.
- Completion moves focus to Pause/Resume. Retry restores focus to the active status filter.

## Accessibility

- Use visible text for every status, ordered ready jobs, and definition-list counters.
- Pause and filters expose aria-pressed; action labels include job titles.
- Announce actions in a polite, atomic status region.
- Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset.

## Motion

- Color transitions use var(--motion-duration); remove them under prefers-reduced-motion: reduce.
- Never imply live execution through autoplay or background timers.

## Responsive behavior

- Collapse backlog and workers to one column below 860px.
- Below 560px use two metric columns and full-width toolbar controls. Wrap long references.

## Notes for AI

- Derive counts from current jobs. Preserve FIFO, unique IDs, and valid slot assignments.
- Blocked work consumes no slots; retry appends at the tail. Pausing leaves running jobs intact.
- Keep the input fixture immutable and emitted snapshots detached from internal state.
- This synthetic preview makes no external requests. Production needs an authoritative scheduler and failure handling.
