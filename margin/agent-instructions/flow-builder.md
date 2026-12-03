# Flow builder — agent instructions

## Preview / Code

Route: `/margin/flow-builder`

Render the Margin **Flow builder** example from `.vitepress/theme/affectui/data/flow-builder.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Author or inspect automation flows visually.
- Show rule branching without forcing raw JSON or YAML.

## When not to use

- Do not hide advanced validation errors.
- Do not use the builder for tiny one-toggle settings.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/flow-builder.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `controls`: Mode switches for edit vs inspect.
- `panels`: Trigger, condition, action, and validation panels.

## Keyboard interactions

- `Tab / Shift+Tab`: Move across the builder surface and property cards.
- `Enter / Space`: Select the focused flow block.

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
