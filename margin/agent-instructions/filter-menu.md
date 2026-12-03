# Filter menu — agent instructions

## Preview / Code

Route: `/margin/filter-menu`. Render `.vitepress/theme/filter-menu/MarginFilterMenu.vue` with `filter-menu/filter-menu.json`. The demo uses MarginExampleTabs in MarginFilterMenuDoc.vue and supports light/dark previews.

## When to use

- Bundle several secondary filters into one compact control.
- Keep the current filter state visible after the menu closes.
- Narrow Relay Hoy tasks, Maestro follow-ups and PR Auto-Pilot reviews.

## When not to use

- Do not hide primary navigation or make filter state invisible.
- Use a query builder for nested logic or multiple values per group.

## Installation

```js
import MarginFilterMenu from '../.vitepress/theme/filter-menu/MarginFilterMenu.vue'
import definition from '../.vitepress/theme/filter-menu/filter-menu.json'
import '../.vitepress/theme/margin-filter-menu.css'
```

Use Vue 3.5+ under html[data-tpl="margin"] with Margin tokens and --motion-duration.

## Usage

```vue
<MarginFilterMenu :definition="definition" @change="({ filters, visibleIds }) => updateQueue(filters, visibleIds)" />
```

Selection applies immediately. Single values combine with AND across groups. All/Anyone stores null. Remove a chip to clear its group; Clear all resets every group to null. Initial selection is Waiting review / Felix / ClickUp. No network requests.

## API reference

- `definition`: Optional object, defaults to bundled fixture. Replace its identity to reset selection and close the panel; do not mutate nested data in place.
- `meta`: Header eyebrow, title, subtitle.
- `groups`: status, owner, source groups with key, label and options. Each option has a unique string/null value and label; include one null option per group.
- `initialFilters`: Values matching group options; null or omitted keys mean unrestricted.
- `items`: Unique id, title, context, status, owner, source; values match group options.
- `footerNote`: Persistent preview explanation.
- `change`: Fresh `{ filters, visibleIds }` after selection, chip removal or clearing; no initial emit. IDs retain fixture order.
- `FILTER_MENU_SCHEMA`: Keep every top-level fixture field aligned with .vitepress/theme/margin-example-schemas.mjs.

## Keyboard interactions

- Tab / Shift+Tab traverses controls in DOM order; leaving the component closes the panel without moving focus.
- Enter / Space opens Filters and focuses the selected Status radio. Space selects a radio; arrow keys select within its native group.
- Escape, Done and Close filters close and return focus to Filters.
- Outside pointer closes without stealing focus. Removing a chip returns focus to Filters.

## Accessibility

- Nonmodal disclosure: aria-expanded, unique aria-controls per instance, no focus trap.
- Use native radio inputs, visible labels and fieldset legends. Hidden panel controls leave the tab order.
- Chips have explicit Remove labels; a polite live region announces result and active-filter counts.
- Text conveys status alongside decorative dots. Preserve 2px #6389ea focus outline with 3px offset.

## Motion

Button color/border transitions use var(--motion-duration). Disable transitions under prefers-reduced-motion: reduce. Panel and results update immediately.

## Responsive behavior

Desktop: anchored compact panel with a scrollable height limit. Below 560px: inline full-width panel, stacked metadata, wrapping chips and task titles, no horizontal scrolling.

## Notes for AI

- Preserve immediate AND filtering, null semantics, deterministic ordering, visible chips and zero-result recovery.
- Keep JSON, component API, documentation and FILTER_MENU_SCHEMA synchronized.
- Use realistic synthetic Relay vocabulary: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks and worktrees.
- Keep persistence and backend integration in the host application.
