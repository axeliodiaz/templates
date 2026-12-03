# Agent checkpoints — agent instructions

## Preview / Code

Route: `/margin/agent-checkpoints`

Render the Margin **Agent checkpoints** example from `.vitepress/theme/affectui/data/agent-checkpoints.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Persist meaningful mid-run checkpoints for long tasks.
- Make resume and handoff states obvious.

## When not to use

- Do not checkpoint trivial actions.
- Do not hide whether a checkpoint is safe to resume from.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/agent-checkpoints.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Checkpoint cards and resume metadata.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through checkpoint cards and actions.
- `Enter / Space`: Resume or inspect the focused checkpoint.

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
