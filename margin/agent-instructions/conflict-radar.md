# Conflict radar — agent instructions

## Preview / Code

Route: `/margin/conflict-radar`

Render the Margin **Conflict radar** example from `.vitepress/theme/affectui/data/conflict-radar.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Show where a PR or worktree is drifting away from its base branch.
- Surface likely merge or submit collisions before they become failures.

## When not to use

- Do not fake precision when conflict confidence is low.
- Do not hide the recovery path after showing the conflict risk.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/conflict-radar.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `metrics`: Conflict score, stale age, and impacted files.
- `panels`: Hot spots, competing branches, and suggested next actions.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through conflict hot spots and actions.
- `Enter / Space`: Open the focused conflict detail or recovery action.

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
