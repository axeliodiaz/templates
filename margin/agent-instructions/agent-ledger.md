# Agent ledger — agent instructions

## Preview / Code

Route: `/margin/agent-ledger`

Render the Margin **Agent ledger** example from `.vitepress/theme/affectui/data/agent-ledger.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Audit what agents cost over time.
- Compare high-cost runs with their outcomes or owners.

## When not to use

- Do not hide unit labels or cost sources.
- Do not turn a ledger into a chart without preserving exact values.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/agent-ledger.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Ledger rows and cost summary views.
- `metrics`: Total cost, average per run, and highest outlier.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through ledger filters and rows.
- `Enter / Space`: Open the focused run for detail.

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
