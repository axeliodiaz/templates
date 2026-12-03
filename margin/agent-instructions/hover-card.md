# Hover card — agent instructions

## Preview / Code

Route: `/margin/hover-card`

Render the Margin **Hover card** example from `.vitepress/theme/affectui/data/hover-card.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Provide quick PR context from a compact chip or link.
- Help operators disambiguate several related PRs before opening one.

## When not to use

- Do not place critical actions inside hover-only surfaces.
- Do not use it as the only way to read important status.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/hover-card.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Anchor chip rows and the expanded hover-card preview.
- `footerNote`: Guidance for fallback on touch and keyboard use.

## Keyboard interactions

- `Tab / Shift+Tab`: Move focus to the anchor chip.
- `Enter / Space`: Open the same details in the primary surface when hover is unavailable.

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
