# Usage meter — agent instructions

## Preview / Code

Route: `/margin/usage-meter`

Render the Margin **Usage meter** example from `.vitepress/theme/affectui/data/usage-meter.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Show quota pressure before the user launches more work.
- Explain how current agent usage affects the next available run window.

## When not to use

- Do not show quota with no actionable next step.
- Do not mix different units without clear labels.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/usage-meter.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `metrics`: Current budget, remaining headroom, and next reset window.
- `panels`: Usage meters plus planning guidance.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through usage summaries and planning cards.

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
