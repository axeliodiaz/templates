# Segmented control — agent instructions

## Preview / Code

Route: `/margin/segmented-control`

Render the Margin **Segmented control** example from `.vitepress/theme/affectui/data/segmented-control.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Switch between a small number of mutually exclusive views.
- Expose context-preserving filters without opening a menu.

## When not to use

- Do not use it for long lists of options.
- Do not treat destructive or confirmatory actions as simple segments.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/segmented-control.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `controls`: Segment options and selected state.
- `panels`: Reference examples of compact, icon-first, and status-aware segments.

## Keyboard interactions

- `Tab / Shift+Tab`: Move into or out of each segmented group.
- `Enter / Space`: Select the focused segment.
- `Arrow keys`: Optional left/right navigation inside a group when implemented.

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
