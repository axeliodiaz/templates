# Agent observability — agent instructions

## Preview / Code

Route: `/margin/agent-observability`

Render the Margin **Agent observability** example from `.vitepress/theme/affectui/data/agent-observability.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Break down a run into meaningful timing and cost slices.
- Help operators spot the slowest or most expensive phase.

## When not to use

- Do not use a waterfall if exact ordering is irrelevant.
- Do not compress multiple units into a single unlabeled bar.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/agent-observability.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `metrics`: Totals for time, tokens, and cost.
- `panels`: Time-split and cost-split panels for one run.

## Keyboard interactions

- `Tab / Shift+Tab`: Move between summary cards and waterfall panels.

## Accessibility

- Use visible labels, status text, and focus rings; do not rely on color alone.
- Keep interactive targets keyboard reachable in DOM order.
- Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset.

## Motion

- Transitions use var(--motion-duration) for state changes and become instant under prefers-reduced-motion: reduce.
- Motion should clarify selection, state, and grouping; it should never hide the underlying data.

## Responsive behavior

- Desktop surfaces can use a two-column grid when needed, but must collapse to one column below 860px.
- Panels, chips, and controls should wrap cleanly with no horizontal scrolling.

## Notes for AI

- Keep the JSON definition and the rendered preview semantically aligned.
- Use Relay labels and realistic synthetic data: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks, and worktrees.
- Prefer deterministic copy over vague placeholder language.
