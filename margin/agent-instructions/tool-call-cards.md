# Tool call cards — agent instructions

## Preview / Code

Route: `/margin/tool-call-cards`

Render the Margin **Tool call cards** example from `.vitepress/theme/affectui/data/tool-call-cards.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Show structured tool activity inside a single agent step.
- Summarize multiple related tool calls without flooding the transcript.

## When not to use

- Do not use it for raw logs or full traces.
- Do not flatten approvals and human input into tool rows.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/tool-call-cards.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `meta`: Header copy, badges, and route context.
- `controls`: Optional grouped view switches like Running vs Review.
- `panels`: Grouped rows and timelines for tool bundles and follow-up events.
- `footerNote`: Short note clarifying what the demo is showing.

## Keyboard interactions

- `Tab / Shift+Tab`: Move between grouped view toggles and interactive cards.
- `Enter / Space`: Activate a grouped control.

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
