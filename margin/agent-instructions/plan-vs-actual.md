# Plan vs actual — agent instructions

## Preview / Code

Route: `/margin/plan-vs-actual`

Use `.vitepress/theme/plan-vs-actual/MarginPlanVsActual.vue` with `.vitepress/theme/plan-vs-actual/plan-vs-actual.json` and `PLAN_VS_ACTUAL_SCHEMA` from `.vitepress/theme/margin-example-schemas.mjs`.

## When to use

Review drift between a planned implementation path and actual execution in Relay Tasks / Plans. Explain added recovery work, skipped verification, and an approval pause with concrete evidence.

## When not to use

Do not fabricate precision when a plan never existed. Use a session log for unstructured exploration; use an approval gate when the operator must authorize an action.

## Installation

Import the component and JSON fixture, plus margin-plan-vs-actual.css. Mount within the Margin token scope (html[data-tpl="margin"]). The definition defaults to the bundled synthetic fixture.

```vue
import MarginPlanVsActual from "../.vitepress/theme/plan-vs-actual/MarginPlanVsActual.vue"
import definition from "../.vitepress/theme/plan-vs-actual/plan-vs-actual.json"
import "../.vitepress/theme/margin-plan-vs-actual.css"

<MarginPlanVsActual :definition="definition" />
```

## Usage

Select a comparison row to inspect its reason and evidence. Show drift only hides matched records. Reset view clears the filter, selects the first record, and closes the timeline. Execution timeline expands the chronological observed steps. All controls operate locally.

```vue
<MarginPlanVsActual :definition="definition" @select="inspectStep" @filter-change="rememberFilter" />
```

## API reference

definition: Object, default bundled JSON; theme: String, default margin (data attribute only; styles require the Margin scope). The definition is replaced as a whole when switching runs. run contains title, task, session, worktree, state, summary, nextAction. steps contains unique id, status, planned, actual, reason, evidence. Status is matched, added, skipped, or pending. planned is { title, minutes } or null for added work. actual is { title, minutes, at } or null for skipped/pending work. Minutes are nonnegative effort; at is display-only local time. Keep records in execution order. select emits { stepId, status } on row activation. filter-change emits { driftOnly } on filter changes and reset. Initial selection and definition replacement do not emit events. No network request or approval is performed.

## Keyboard interactions

Tab / Shift+Tab moves through the labeled checkbox, reset button, row buttons, and timeline disclosure. Space toggles the checkbox. Enter / Space activates row buttons, reset, and the native summary disclosure. Focus stays on the activated control; there are no global shortcuts.

## Accessibility

Native buttons expose aria-pressed selection. A visible checkbox label names the filter. Text labels distinguish On plan, Added step, Skipped, and Paused without relying on color. Polite live regions announce the visible count and selected evidence. Native details/summary exposes disclosure state. The Margin focus ring is 2px #6389ea with a 3px offset. Empty runs and filters have explicit messages.

## Motion

Selection and hover transitions use var(--motion-duration). Under prefers-reduced-motion: reduce transitions are disabled. There is no autoplay, animated counter, or timed content replacement.

## Responsive behavior

Desktop pairs intended and observed execution in two columns. Below 860px each pair stacks with visible lane labels. Below 560px metrics and header stack and reset spans the available width. Long worktree and evidence strings wrap without horizontal scrolling.

## Notes for AI

Keep JSON, schema, component API, and agent instructions synchronized. Preserve the original plan when recording drift; added work has no planned budget and skipped work has no actual execution. Drift counts every non-matched record, including approval pauses. Observed effort excludes waiting time and does not claim completed full-suite coverage. Use realistic synthetic Relay labels and evidence; never infer approval or publish from selection. Supply an empty steps array when no plan exists, and do not manufacture comparisons.
