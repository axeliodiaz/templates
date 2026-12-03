# Toaster stack — agent instructions

## Preview / Code

Route: `/margin/toaster-stack`

Render the Margin **Toaster stack** example from `.vitepress/theme/affectui/data/toaster-stack.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Report short-lived async work like branch sync, tests, or auto-complete actions.
- Surface retry paths without forcing a modal.

## When not to use

- Do not use toast stacks for durable task state or approvals.
- Do not stack endless informational toasts that never resolve or dismiss.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/toaster-stack.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `metrics`: Summary counts for active and queued notifications.
- `panels`: Pending, success, and failure toast rows plus action guidance.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through visible toasts and actions.
- `Enter / Space`: Activate the focused toast action.
- `Escape`: Dismiss the focused non-blocking toast.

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
