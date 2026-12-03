# Plan vs actual — agent instructions

## Preview / Code

Route: `/margin/plan-vs-actual`

Render the Margin **Plan vs actual** example from `.vitepress/theme/affectui/data/plan-vs-actual.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Review drift between a planned implementation path and actual execution.
- Explain why timelines or outputs diverged.

## When not to use

- Do not fabricate precision when a plan never existed.
- Do not hide the actual recovery steps after drift is detected.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/plan-vs-actual.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Plan lane, actual lane, and drift summary.

## Keyboard interactions

- `Tab / Shift+Tab`: Move across comparison rows and actions.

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
