# Diff timeline — agent instructions

## Preview / Code

Route: `/margin/diff-timeline`

Render the Margin **Diff timeline** example from `.vitepress/theme/affectui/data/diff-timeline.json` using the shared `MarginAffectUiPattern.vue` surface.

## When to use

- Explain how a PR changed across review rounds.
- Give reviewers historical context before they leave more comments.

## When not to use

- Do not replace the actual diff viewer.
- Do not compress meaningful review history into one vague status line.

## Installation

```vue
import definition from '../.vitepress/theme/affectui/data/diff-timeline.json'
import MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'

<MarginAffectUiPattern :definition="definition" />
```

## Usage

```vue
<MarginAffectUiPattern :definition="definition" />
```

## API reference

- `panels`: Patch events, review loops, and resolution history.
- `metrics`: Pushes, comments, and open findings counters.

## Keyboard interactions

- `Tab / Shift+Tab`: Move across timeline events.
- `Enter / Space`: Open the focused diff checkpoint or comment cluster.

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
