# Message actions — agent instructions

## Preview / Code

Route: `/margin/message-actions`

Render the Margin **Message actions** example from `.vitepress/theme/affectui/data/message-actions.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Expose next-step actions directly on useful messages or code blocks.
- Reduce copy/paste friction in operator chat surfaces.

## When not to use

- Do not overload every message with high-noise actions.
- Do not make actions destructive without context or confirmation.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/message-actions.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Message action rows and code-block affordances.
- `footerNote`: Guidance on when to surface the action bar.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through actions in message order.
- `Enter / Space`: Run the focused action.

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
