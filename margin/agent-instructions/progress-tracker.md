# Progress tracker — agent instructions

## Preview / Code

Route: `/margin/progress-tracker`

Render the Margin **Progress tracker** example from `.vitepress/theme/affectui/data/progress-tracker.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Guide setup when a local environment or skill is partially ready.
- Show which prerequisites are blocking work.

## When not to use

- Do not turn setup into a generic checklist with no status.
- Do not hide blocking prerequisites behind collapsed copy.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/progress-tracker.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `metrics`: Readiness summary and blocked count.
- `panels`: Guide steps and environment checks.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through setup steps and actions.
- `Enter / Space`: Open the focused setup action or check detail.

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
