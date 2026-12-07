# Empty state — agent instructions

## Preview / Code

Route: `/margin/empty-state`. Render `.vitepress/theme/empty-state/MarginEmptyState.vue` with `.vitepress/theme/empty-state/empty-state.json`. The demo uses MarginExampleTabs through MarginEmptyStateDoc.vue.

## When to use

Explain why Sessions is empty on first use, why a search has no results, or why an approvals queue is fully cleared. Always provide a useful next step.

## When not to use

Do not use this for loading, network failures, permission errors, or missing data whose cause is unknown. Those states need their own progress or recovery feedback.

## Installation

Import the Vue component, its JSON fixture, and margin-empty-state.css. Supply Margin surface, bg, ink, muted, line, soft, and motion tokens through your theme.

```vue
import MarginEmptyState from '../.vitepress/theme/empty-state/MarginEmptyState.vue'
import definition from '../.vitepress/theme/empty-state/empty-state.json'
import '../.vitepress/theme/margin-empty-state.css'

<MarginEmptyState :definition="definition" />
```

## Usage

The component owns ephemeral preview state. Switching scenarios and Reset preview restore the fixture. Actions emit intent after updating local results; connect production actions in the parent.

```vue
<MarginEmptyState :definition="definition" @scenario-change="selectScenario" @action="handleAction" />
```

## API reference

definition: Object defaults to empty-state.json. theme: String defaults to margin and sets data-theme; the Margin host provides tokens. definition requires the three canonical scenario IDs first-use, no-results, cleared. Each scenario has number, label, surface, context, title, detail, icon, reason, guidance, resultTitle, initialQuery, initialFilters, primary, secondary, and items. initialFilters contains owner (All, You, Team) and status (All, Waiting, Ready, Draft). Actions have id and label; rows have id, title, detail, status, owner. newSession is the row shown by start-session; footerNote is explanatory copy. scenario-change emits the selected ID. action emits { scenarioId, actionId, items }, with shallow copies of visible rows. Action IDs are start-session, open-history, clear-filters, edit-menu, open-queue, view-hoy. Replacing definition resets the preview; treat nested data as immutable.

## Keyboard interactions

Tab / Shift+Tab move through scenario buttons, search, recovery actions, and Reset preview in DOM order. Enter / Space activate native buttons. Edit menu focuses the labeled search field. Typing filters title and detail, ignoring case and surrounding whitespace. Owner and Status selects further narrow the results; Clear filters resets all three controls. No global shortcuts are registered.

## Accessibility

Scenario buttons expose aria-pressed inside a labeled group. Search has a visible label; decorative artwork is aria-hidden. A persistent polite role=status announces action feedback without moving focus. Recovery buttons stay mounted when results replace the empty message. Focus uses a 2px #6389ea outline with a 3px offset. Do not use color as the only status signal.

## Motion

Button fill and border transitions use var(--motion-duration). Under prefers-reduced-motion: reduce, transitions are disabled. The illustration is static and result replacement has no entrance animation.

## Responsive behavior

The preview and anatomy panel use two columns on desktop and one below 860px. Below 560px the header and action buttons stack. Search fills the available width; text and result metadata wrap without horizontal scrolling.

## Notes for AI

Preserve the three distinct causes and the baseline recovery labels. Keep all data synthetic: Maestro, Sessions, PR Auto-Pilot, General Tasks, ClickUp, Hoy, and worktrees. Never infer an error from an empty array. Keep the JSON, EMPTY_STATE_SCHEMA, emitted payloads, and agent instructions aligned. Repeated Start session is deterministic; it shows the same synthetic draft rather than creating external work. View Hoy reuses the follow-up rows in a Hoy context.
