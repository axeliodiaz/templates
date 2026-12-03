# Thinking state — agent instructions

## Preview / Code

Route: `/margin/thinking-state`

Render the Margin **Thinking state** example from `.vitepress/theme/affectui/data/thinking-state.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Show long-lived agent work that benefits from operator trust.
- Explain what the system is checking before it takes a risky action.

## When not to use

- Do not use it for instant tasks that finish in under a second.
- Do not expose hidden chain-of-thought or sensitive raw reasoning.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/thinking-state.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `meta`: Current run title, status, and high-level context.
- `metrics`: Progress, confidence, and risk counters.
- `panels`: Visible hypotheses, checks, and next-step panels.

## Keyboard interactions

- `Tab / Shift+Tab`: Move across state toggles and visible sections.
- `Enter / Space`: Switch visible mode or confirm the focused state pill.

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
