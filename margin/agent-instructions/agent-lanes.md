# Agent lanes — agent instructions

## Preview / Code

Route: `/margin/agent-lanes`

Render the Margin **Agent lanes** example from `.vitepress/theme/affectui/data/agent-lanes.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Explain multi-agent work ownership over time.
- Show where a handoff, wait, or block happened in the mission timeline.

## When not to use

- Do not use it for single-step actions.
- Do not hide a blocked handoff inside generic status text.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/agent-lanes.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Lane ownership and timeline events by agent or role.
- `metrics`: Active lanes and blocked waits.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through lane cards and timeline segments.
- `Enter / Space`: Open details for the focused lane event.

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
