# Empty state — agent instructions

## Preview / Code

Route: `/margin/empty-state`

Render the Margin **Empty state** example from `.vitepress/theme/affectui/data/empty-state.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Explain why a surface is empty and what the operator can do next.
- Turn blank views into action-oriented starting points.

## When not to use

- Do not use a generic “nothing here” message when a specific reason exists.
- Do not hide the primary recovery action.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/empty-state.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: First-use, no-results, and cleared-state examples.
- `footerNote`: Guidance for the next-step CTA.

## Keyboard interactions

- `Tab / Shift+Tab`: Move to the recovery or setup actions.
- `Enter / Space`: Activate the focused recovery action.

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
