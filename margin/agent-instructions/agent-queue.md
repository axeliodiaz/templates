# Agent queue — agent instructions

## Preview / Code

Route: `/margin/agent-queue`

Render the Margin **Agent queue** example from `.vitepress/theme/affectui/data/agent-queue.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Show which jobs are queued, running, or waiting for slots.
- Explain concurrency limits without forcing the user into logs or settings.

## When not to use

- Do not use it for full historical auditing.
- Do not mix queue order with project priorities unless that relationship is explicit.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/agent-queue.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `metrics`: Queued, running, and blocked counters.
- `panels`: Lane rows for FIFO items and active worker slots.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through queue controls and lane cards.
- `Enter / Space`: Activate the focused lane action or filter.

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
