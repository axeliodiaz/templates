# Agent steering — agent instructions

## Preview / Code

Route: `/margin/agent-steering`

Render the Margin **Agent steering** example from `.vitepress/theme/affectui/data/agent-steering.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Expose mid-run adjustments like pause, resume, or redirect.
- Keep long-running automation under operator supervision.

## When not to use

- Do not use it for configuration that belongs in settings.
- Do not make steering controls ambiguous or hidden behind menus.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/agent-steering.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `controls`: Run steering modes such as Observe, Guide, or Pause.
- `panels`: Run state and available steering actions.

## Keyboard interactions

- `Tab / Shift+Tab`: Move between steering modes and action buttons.
- `Enter / Space`: Apply the focused steering mode or action.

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
