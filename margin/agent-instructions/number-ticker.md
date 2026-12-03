# Number ticker — agent instructions

## Preview / Code

Route: `/margin/number-ticker`

Render the Margin **Number ticker** example from `.vitepress/theme/affectui/data/number-ticker.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Show small changes in counts, budget, or queue size.
- Help operators notice movement in top-line metrics.

## When not to use

- Do not animate numbers that change too frequently to read.
- Do not replace a real trend chart when historical context matters.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/number-ticker.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `metrics`: Ticker cards with value, delta, and supporting detail.
- `panels`: Context about what changed and why.

## Keyboard interactions

- `Tab / Shift+Tab`: Move between the KPI cards and related panels.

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
