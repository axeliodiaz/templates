# Running now — agent instructions

## Preview / Code

Route: `/margin/running-now`

Render the Margin **Running now** example from `.vitepress/theme/affectui/data/running-now.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Expose the single most important active job in a compact surface.
- Keep background work visible without opening a full queue view.

## When not to use

- Do not try to summarize many unrelated jobs in one pill.
- Do not use it as the only place to manage failures.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/running-now.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `metrics`: Small counters like active jobs or free slots.
- `panels`: Header pill states and escalation path.

## Keyboard interactions

- `Tab / Shift+Tab`: Move to the pill or its companion action.
- `Enter / Space`: Open the detailed queue or run view.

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
