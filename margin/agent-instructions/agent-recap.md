# Agent recap — agent instructions

## Preview / Code

Route: `/margin/agent-recap`

Render the Margin **Agent recap** example from `.vitepress/theme/affectui/data/agent-recap.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Summarize a block of unattended progress when the operator returns.
- Highlight what changed, what failed, and what still needs human attention.

## When not to use

- Do not duplicate a full activity feed.
- Do not collapse blocking failures into a feel-good summary.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/agent-recap.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `metrics`: Count of completed, blocked, and pending items.
- `panels`: Summary cards, notable changes, and next actions.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through recap sections and next actions.
- `Enter / Space`: Open the focused follow-up item.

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
