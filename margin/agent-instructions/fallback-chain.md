# Fallback chain — agent instructions

## Preview / Code

Route: `/margin/fallback-chain`

Render the Margin **Fallback chain** example from `.vitepress/theme/affectui/data/fallback-chain.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Show what happens if a model, tool, or run path fails.
- Preserve operator trust by making the fallback explicit.

## When not to use

- Do not pretend a fallback is equivalent when it loses capability.
- Do not hide the final stop condition.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/fallback-chain.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Primary path, fallback path, and hard stop conditions.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through fallback stages and actions.
- `Enter / Space`: Open the focused fallback detail.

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
