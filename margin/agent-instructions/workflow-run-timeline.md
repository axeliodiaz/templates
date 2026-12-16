# Workflow run timeline — agent instructions

## Preview / Code

Route: `/margin/workflow-run-timeline` (canonical URL: `https://templates.axeldiaz.com/margin/workflow-run-timeline`).
Render `.vitepress/theme/workflow-run-timeline/MarginWorkflowRunTimeline.vue` with `.vitepress/theme/workflow-run-timeline/workflow-run-timeline.json`. The preview uses `MarginExampleTabs` for Preview, Code, and Structure, with `WORKFLOW_RUN_TIMELINE_SCHEMA` from `margin-example-schemas.mjs`.

## When to use

- People need to see the runs of an automation over hours or days — where each run is, what it waits on, and which runs failed.
- Outreach sequences, lead routing, onboarding flows, approvals, and other workflows mixing integrations, AI agents, and people.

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
  :labels="{ action: 'Send', wait: 'Waiting for reply', record: 'CRM' }"
  @shift="(dir) => shiftWindow(dir)"
  @open="(runId) => openRunDrawer(runId)"
/>
```

Pass `runs`, `from`, and `to` to render staggered floating run tracks beneath a sticky horizontal time axis (days, hours, dashed vertical gridlines, and a pill `now` marker — no left table column). Inside each rounded track, phases render as colored dots joined by solid or dashed lines over a subtle hatched elapsed fill, with pending capacity left open past `now` and scheduled runs drawn as dashed placeholders. Attach `@shift` to render previous/next buttons beside the footer date range; handle `@open` to open a full run inspector.

## API reference

- `runs`: `WorkflowRun[]`, defaulting to `definition.runs`. Each run has unique `id`, `label`, optional `subject`, `status` (`completed`, `running`, `needs-you`, `failed`, `scheduled`), optional `scheduled` boolean, optional `until` timestamp past `now`, and ordered `phases[]`.
- `runs[].phases[]`: unique `id`, `kind` (`trigger`, `lookup`, `agent`, `approval`, `action`, `wait`, `record`), `label`, `start`, optional `end`, optional `status`, optional `note`.
- `from`: `number | Date | string`, axis start. Runs wholly before `from` or wholly after `to` are left out.
- `to`: `number | Date | string`, axis end. Ranges under 24 hours switch to a live view in minutes or seconds with no day row and dashed gridlines at every tick.
- `now`: `number | Date | string`, optional controlled clock timestamp.
- `labels`: `Partial<Record<PhaseKind, string>>`, custom names for the phase kinds in the bottom legend and hover card.
- `shift`: emits `-1 | 1` when footer range navigation buttons are activated; listening to `@shift` reveals the buttons beside the date range.
- `open`: emits the run `id` when a run track pill is clicked or activated with Enter or Space.
- `className`: extra class string on `.ui-wrtc`.
- `maxHeight`: sets `--ui-wrtc-max-height` (default `560px`).

## Keyboard interactions

- `Tab` / `Shift+Tab`: move from run track to run track and optional footer range buttons in DOM order; a focused run shades its span on the axis, displays start/end chips, fades the other lanes, and opens its floating phase breakdown card.
- `Enter` or `Space`: open the focused run (`open` event).
- `Escape`: dismiss the active detail card while keeping focus on the run track button.

## Accessibility

- Runs are a semantic ordered list of native track buttons whose accessible names include label, subject, written status, and times.
- The active run detail card uses `role="tooltip"` linked via `aria-describedby`, showing every phase, swatch or 3×3 agent grid, note, and duration.
- Status is always written out (`Needs you`, `Failed`, `Running`, `Completed`, `Scheduled`) with WCAG AA ≥ 4.5:1 contrast in light and dark modes.
- Focus uses a 2px `#6389ea` outline; mobile interactive track buttons and range buttons enforce a 44px minimum touch target.
- Pulsing halos, running sheen sweeps, and the twinkling agent grid stop under `prefers-reduced-motion: reduce`.

## Motion

- Staggered run lanes entrance-stagger on preview mount via `useMarginExampleMotion`.
- Running phases grow to `now` in pink with a hatched elapsed fill, sweeping sheen, and a soft pulsing ring head; waiting approvals draw dashed in amber and ping faster; hovering or focusing a run fades the other lanes and shades its span.
- All animations and transitions disable cleanly under `prefers-reduced-motion: reduce`.

## Responsive behavior

- Chart canvas keeps `min-width: 530px` (customizable via `--ui-wrtc-min-width`) so desktop viewports show the complete 4-day range without clipping while narrow viewports (375px) scroll horizontally inside the card without page overflow; subtle edge fades indicate overflow and the footer legend and date range wrap cleanly.
- Colored phase labels appear underneath tracks only when a phase segment is wide enough; the hover/focus card always lists every phase.
- Vertical scroll under the sticky time axis uses `--ui-wrtc-max-height` (default `560px`) with a bottom fade indicator.
- Long names and notes truncate with an ellipsis and expose full text in tooltips and the detail card; RTL pages keep time running left to right.

## Notes for AI

- Keep fixture, `WORKFLOW_RUN_TIMELINE_SCHEMA`, component, and agent instructions synchronized.
- Never mutate supplied `runs` or trigger live external requests from `@open` or `@shift` in documentation previews.
- Format axis and tooltip times in UTC for deterministic SSR and client hydration, preserve `color-scheme: light` on light previews even under OS dark mode, and keep all text and 11–12px chip contrast pairs at ≥ 4.5:1 in light and dark modes.
