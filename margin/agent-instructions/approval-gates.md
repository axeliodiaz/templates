# Approval gates — agent instructions

## Preview / Code

Route: `/margin/approval-gates`

Render the Margin **Approval gates** example from `.vitepress/theme/affectui/data/approval-gates.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Pause automation until a human chooses approve, reject, or ask for changes.
- Make decision context visible without forcing a full detail page.

## When not to use

- Do not use it for informational notices.
- Do not hide the consequence of each choice.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/approval-gates.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Decision rows and approval card details.
- `footerNote`: Rules for when a human decision is required.

## Keyboard interactions

- `Tab / Shift+Tab`: Move between decision rows and actions.
- `Enter / Space`: Approve, reject, or open details for the focused card.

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
