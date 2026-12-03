# Filter menu — agent instructions

## Preview / Code

Route: `/margin/filter-menu`

Render the Margin **Filter menu** example from `.vitepress/theme/affectui/data/filter-menu.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Bundle several secondary filters into one compact control.
- Keep the current filter state visible after the menu closes.

## When not to use

- Do not hide the primary navigation inside a filter menu.
- Do not make filter state invisible after selection.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/filter-menu.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `controls`: Top-level filter groups such as status, owner, or source.
- `panels`: Visible active-chip output plus grouped menu contents.

## Keyboard interactions

- `Tab / Shift+Tab`: Move between filter groups and active chips.
- `Enter / Space`: Open or apply a filter option.
- `Escape`: Close the active menu layer.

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
