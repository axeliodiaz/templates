# Model picker — agent instructions

## Preview / Code

Route: `/margin/model-picker`

Render the Margin **Model picker** example from `.vitepress/theme/affectui/data/model-picker.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Choose between fast, balanced, and deep-reasoning models before a run starts.
- Surface constraints like context window or cost class inline.

## When not to use

- Do not show it when the model is fixed by automation.
- Do not bury critical limits like cost class or speed in hover-only affordances.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/model-picker.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `controls`: Segmented selection for task profile or pricing mode.
- `metrics`: Quick comparison chips for speed, context, and cost.
- `panels`: Model cards and decision guidance.

## Keyboard interactions

- `Tab / Shift+Tab`: Move across model filters and cards.
- `Enter / Space`: Choose the focused model card.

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
