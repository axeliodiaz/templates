# Progress tracker — agent instructions

## Preview / Code

Route: `/margin/progress-tracker`. Render the bespoke `.vitepress/theme/progress-tracker/MarginProgressTracker.vue` with `progress-tracker.json` from the same directory. Use `MarginExampleTabs` and `MarginGuidePreview` for Preview / Code / Structure and appearance controls.

## When to use

- Guide environment health setup and make missing prerequisites visible.
- Explain tool readiness for Relay, Maestro, Sessions, PR Auto-Pilot and worktrees.

## When not to use

- Do not use readiness as an estimate of agent execution time.
- Do not hide blockers or use an unqualified checklist.

## Installation

```vue
import MarginProgressTracker from '../.vitepress/theme/progress-tracker/MarginProgressTracker.vue'
import definition from '../.vitepress/theme/progress-tracker/progress-tracker.json'
import '../.vitepress/theme/margin-progress-tracker.css'

<MarginProgressTracker :definition="definition" />
```

Mount inside a Margin token scope. Props: `definition` defaults to the fixture; `theme` defaults to `margin` and supplies data-theme.

## Usage

Select a prerequisite for guidance. Recheck environment applies `result` only to pending checks. Simulate fix & verify marks the selected check ready; ready checks disable that action. Reset demo restores the fixture. All behavior is synthetic: never run commands, authenticate or install software from this component.

The component copies the fixture; it never mutates the input. Definition replacement or deep edits reset the snapshot. Empty checks show an empty state, disable recheck and never signal completion.

## API reference

- `type`: `progress-tracker`.
- `environment`: `id`, `title`, `subtitle`, ordered `checks`.
- `environment.checks[]`: unique `id`, `label`, `tool`, `status`, `result`, `detail`, `instruction`, `readyDetail`, `usedBy`. Copy fields are strings.
- `status`: `ready | blocked | pending`; `result`: `ready | blocked`, applied on recheck only to pending checks.
- `check`: `{ source: 'all' | 'repair', checks: [{ id, status }] }`. All includes the whole snapshot; repair includes the selected check.
- `complete`: `{ environmentId, readyCount }` on transition to all ready, once until reset.
- `reset`: `{ environmentId }` after restoring the snapshot and first blocked selection.
- Readiness and counts derive from current checks. Schema: `PROGRESS_TRACKER_SCHEMA` in `.vitepress/theme/margin-example-schemas.mjs`.

## Keyboard interactions

- Tab / Shift+Tab traverses native prerequisite and action buttons in DOM order.
- Enter / Space activates a button. No global shortcuts or focus traps.
- Selection uses `aria-pressed`; disabled verification is skipped by keyboard navigation.

## Accessibility

- Preserve ordered prerequisites and visible text statuses; color never carries status alone.
- Use a named native progress element and a polite atomic `role="status"` notice.
- Keep blockers visible; feedback must not move focus.
- Preserve the Margin focus ring: 2px `#6389ea` outline, 3px offset.

## Motion

Use `var(--motion-duration)` for control and progress transitions. Remove transitions under `prefers-reduced-motion: reduce`. No timers or autoplay.

## Responsive behavior

Two columns collapse below 860px. Header and actions stack below 560px; long guidance wraps and statuses remain readable.

## Notes for AI

Keep the fixture, schema, component API and these instructions aligned. The synthetic fixture starts at five of seven ready, with Xcode simulator blocked and project dependencies pending. Recheck reveals the dependency blocker. Never hardcode percentages or treat a simulated fix as proof of production readiness. Wire a separately verified environment service for production usage.
