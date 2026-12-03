# Autonomy dial — agent instructions

## Preview / Code

Route: `/margin/autonomy-dial`

Render the Margin **Autonomy dial** example from `.vitepress/theme/affectui/data/autonomy-dial.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Let the operator control how much the system can do automatically.
- Make destructive vs non-destructive modes visible before execution starts.

## When not to use

- Do not hide autonomy mode inside a settings drawer.
- Do not allow live mode without explaining what it can trigger.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/autonomy-dial.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `controls`: Mode selector for Dry run, Assisted, or Live.
- `metrics`: Coverage and guardrail counters per mode.
- `panels`: Mode summary, allowed actions, and warnings.

## Keyboard interactions

- `Tab / Shift+Tab`: Move between autonomy options and warning panels.
- `Enter / Space`: Select the focused autonomy mode.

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
