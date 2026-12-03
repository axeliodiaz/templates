# Agent findings — agent instructions

## Preview / Code

Route: `/margin/agent-findings`

Render the Margin **Agent findings** example from `.vitepress/theme/affectui/data/agent-findings.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Show likely bugs, risks, or missing tests before human review.
- Cluster findings by severity and actionability.

## When not to use

- Do not pass off low-confidence speculation as a blocking bug.
- Do not bury missing-test risk under cosmetic notes.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/agent-findings.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Findings list, severity clusters, and suggested next patches.

## Keyboard interactions

- `Tab / Shift+Tab`: Move through findings and suggested actions.
- `Enter / Space`: Open the focused finding or patch suggestion.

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
