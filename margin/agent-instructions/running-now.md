# Running now — agent instructions

## Preview / Code

Route: `/margin/running-now`

Render `.vitepress/theme/running-now/MarginRunningNow.vue` with `.vitepress/theme/running-now/running-now.json`. Use `RUNNING_NOW_SCHEMA` from `.vitepress/theme/margin-example-schemas.mjs`.

## When to use

Expose the single most important active job in a compact header. Keep background work visible without opening a full queue view.

## When not to use

Do not summarize many unrelated jobs in one pill or use it as the only place to manage failures. Keep blocked reasons available in the detailed run view.

## Installation

Import MarginRunningNow.vue, running-now.json, and margin-running-now.css from .vitepress/theme. Mount inside a Margin token scope (data-tpl="margin").

## Usage

Open the pill to inspect progress, pause or resume the worker, and complete the next step. The demo state selector exposes running, paused, blocked, completed, and idle states. All actions are local synthetic interactions; connect emitted events to your app.

```vue
<MarginRunningNow :definition="definition" @open-queue="openQueue" @status-change="onStatusChange" />
```

## API reference

definition (Object) defaults to running-now.json. definition.type is running-now. definition.run contains id, title, repository, branch, worker, elapsed (display string), status, completedSteps (integer), steps (string array), and blockedReason. definition.activeJobs is queue context metadata, not a live counter. status is running | paused | blocked | completed | idle. completedSteps must be between zero and steps.length. status-change emits { runId, status }; open-queue emits { runId }, with null for idle. Replacement or deep updates to definition reset local status and progress. Elapsed time is fixed synthetic copy. Pausing does not increment progress. Completing the final step changes status to completed. Blocked and idle states expose queue navigation without a resume action.

## Keyboard interactions

Tab / Shift+Tab moves through the pill and visible controls. Enter / Space activates native buttons. Escape inside the component closes details and restores focus to the pill. Finishing the last step also returns focus to the pill. The state selector uses native select keyboard behavior. No global shortcuts are installed.

## Accessibility

The disclosure exposes aria-expanded and a unique aria-controls target per instance. Hidden details leave the tab order. The inline region is nonmodal and does not trap focus. A polite status message announces local actions; visible text distinguishes every state without relying on color. Native progress has an accessible label; the current step uses aria-current. Focus uses a 2px #6389ea outline with a 3px offset.

## Motion

Transitions use var(--motion-duration). Under prefers-reduced-motion: reduce all component transitions are disabled. Progress changes without continuous animation, timers, or flashing.

## Responsive behavior

The pill truncates its summary on desktop while the expanded details preserve the full title. Below 560px the header stacks, controls wrap, and elapsed copy is hidden in the pill but remains in details. Long branch names wrap; the panel stays inline without horizontal scrolling.

## Notes for AI

Preserve the canonical /margin/running-now route and realistic Relay vocabulary: Maestro, PR Auto-Pilot, worktrees, and queue. Keep the component, fixture, schema, and these instructions aligned. Do not add network calls or imply a real worker was paused. Use a new definition object for a new run and keep the pill focused on one highlighted job.
