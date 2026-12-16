# Workflow run timeline — agent instructions

## Preview / Code

Route: `/margin/workflow-run-timeline` (canonical URL: `https://templates.axeldiaz.com/margin/workflow-run-timeline`).
Render `.vitepress/theme/workflow-run-timeline/MarginWorkflowRunTimeline.vue` with `.vitepress/theme/workflow-run-timeline/workflow-run-timeline.json`. The preview uses `MarginExampleTabs` for Preview, Code, and Structure, with `WORKFLOW_RUN_TIMELINE_SCHEMA` from `margin-example-schemas.mjs`.

## When to use

- People need to see the runs of an automation over hours or days — where each run is, what it waits on, and which runs failed.
- Invoice reconciliation, outreach sequences, lead routing, onboarding flows, and other workflows mixing integrations, AI agents, and human approvals.

## When not to use

- Authoring or editing the workflow topology itself; use `/margin/flow-builder`.
- Inspecting sub-second spans and token cost inside a single run; use `/margin/agent-observability`.
- Inspecting multi-agent ownership handoffs across fixed lanes; use `/margin/agent-lanes`.

## Installation

```vue
import MarginWorkflowRunTimeline from '../.vitepress/theme/workflow-run-timeline/MarginWorkflowRunTimeline.vue'
import definition from '../.vitepress/theme/workflow-run-timeline/workflow-run-timeline.json'
import '../.vitepress/theme/margin-workflow-run-timeline.css'

<MarginWorkflowRunTimeline
  :runs="definition.runs"
  :from="definition.from"
  :to="definition.to"
  :now="definition.now"
/>
```

Mount inside Margin's scoped Bootstrap 6 token surface (`html[data-tpl='margin']` with `.lab.b2-bs6.b2-margin`).

## Usage

```vue
<MarginWorkflowRunTimeline
  :runs="runs"
  :from="rangeStart"
  :to="rangeEnd"
  :now="clockMs"
  :labels="{ approval: 'Human sign-off', agent: 'AI audit' }"
  @shift="(dir) => shiftWindow(dir)"
  @open="(runId) => openRunDrawer(runId)"
/>
```

Pass `runs`, `from`, and `to` to render tracks across the time window. Supply `now` for a controlled clock, or omit it when passing `runs` so the vertical now line tracks real time. Attach `@shift` to render Earlier and Later range buttons beside the header; handle `@open` to open a full run inspector.

## API reference

- `runs`: `WorkflowRun[]`, defaulting to `definition.runs`. Each run has unique `id`, `label`, optional `subject`, `status` (`completed`, `running`, `needs-you`, `failed`, `scheduled`), optional `scheduled` boolean, optional `until` timestamp past `now`, and ordered `phases[]`.
- `runs[].phases[]`: unique `id`, `kind` (`trigger`, `lookup`, `agent`, `approval`, `action`, `wait`, `record`), `label`, `start`, optional `end`, optional `status`, optional `note`.
- `from`: `number | Date | string`, axis start. Runs wholly before `from` or wholly after `to` are left out.
- `to`: `number | Date | string`, axis end. Ranges under 24 hours switch to a live view in minutes or seconds with no day row and dashed gridlines at every tick.
- `now`: `number | Date | string`, optional controlled clock timestamp.
- `labels`: `Partial<Record<PhaseKind, string>>`, custom names for the seven phase kinds in the legend and tooltip card.
- `shift`: emits `-1 | 1` when Earlier or Later is activated; listening to `@shift` reveals the shift buttons.
- `open`: emits the run `id` when a run track is clicked or activated with Enter or Space.
- `className`: extra class string on `.ui-wrtc`.
- `maxHeight`: sets `--ui-wrtc-max-height` (default `560px`).

## Keyboard interactions

- `Tab` / `Shift+Tab`: move from run to run and across controls in DOM order; a focused run shades its span on the axis and opens its detail card.
- `Enter` or `Space`: open the focused run (`open` event).
- `Escape`: dismiss the active detail card while keeping focus on the run button.

## Accessibility

- Runs are a semantic list of native buttons whose accessible names include label, subject, written status, and times.
- The active run detail card uses `role="tooltip"` linked via `aria-describedby`, showing every phase and its duration.
- Status is always written out (`Completed`, `Running`, `Needs you`, `Failed`, `Scheduled`) with WCAG AA ≥ 4.5:1 contrast in light and dark modes.
- Focus uses a 2px `#6389ea` outline with a 3px offset; mobile controls enforce a 44px minimum touch target.
- Pulsing halos, running sheen sweeps, and the twinkling agent mark stop under `prefers-reduced-motion: reduce`.

## Motion

- Rows and cards entrance-stagger on preview mount via `useMarginExampleMotion`.
- Running phases grow with `now` in pink with hatched fill, sweeping sheen, and a soft pulsing ring head; waiting approvals draw dashed and ping faster; hovering or focusing a run fades the others and shades its span.
- All animations and transitions disable cleanly under `prefers-reduced-motion: reduce`.

## Responsive behavior

- Chart canvas keeps `min-width: 620px` and scrolls horizontally inside its card on narrow viewports (375px); header controls and phase legend wrap cleanly.
- Inline phase names appear only beneath segments wide enough for them; the detail card always lists every phase.
- Vertical scroll under the sticky time axis uses `--ui-wrtc-max-height` (default `560px`) with a bottom fade indicator.
- Long names and notes truncate with an ellipsis and expose full text on hover and in the detail card; RTL pages keep time running left to right.

## Notes for AI

- Keep fixture, `WORKFLOW_RUN_TIMELINE_SCHEMA`, component, and agent instructions synchronized.
- Never mutate supplied `runs` or trigger live external requests from `@open` or `@shift` in documentation previews.
- Format axis and tooltip times in UTC for deterministic SSR and client hydration, and keep all text and 11–12px chip contrast pairs at ≥ 4.5:1 in light and dark modes.
