# Thinking state — agent instructions

## Preview / Code

Route: `/margin/thinking-state`. Render `.vitepress/theme/thinking-state/MarginThinkingState.vue` with `.vitepress/theme/thinking-state/thinking-state.json`. The demo is wrapped by MarginExampleTabs in MarginThinkingStateDoc.vue.

## When to use

Show long-lived Relay / Sessions work with visible progress, hypotheses, evidence, and risk before proposing an action in Maestro.

## When not to use

Avoid instant tasks, sensitive logs, and raw private chain-of-thought. This surface does not grant approval.

## Installation

Import MarginThinkingState.vue, thinking-state.json, and margin-thinking-state.css from `.vitepress/theme/thinking-state/` (CSS is one directory above). Mount within the Margin token shell, with `html[data-tpl='margin']`.

## Usage

`<MarginThinkingState :definition="definition" @change="handleCheckpoint" />`

Advance check moves one snapshot. Pause session disables advancement; Resume session restores it. Reset restores run.initialStep and Investigating view. Composing shows the current recap. Last checkpoint is Complete. Empty steps disables pause and advance. No timers or network writes.

## API reference

- `definition`: Object prop defaulting to thinking-state.json. Replacing or mutating it resets local state without emitting change.
- `type`: `thinking-state`, described by `THINKING_STATE_SCHEMA`.
- `run`: id, eyebrow, title, context, initialStep (zero-based integer, clamped), steps.
- `run.steps[]`: unique id, title, elapsed (snapshot label), progress and confidence (0–100), risk (Low or Review required), summary, hypotheses.
- `hypotheses[]`: unique id, title, status (Checking, Supported, Ruled out, Needs review), evidence.
- `change`: { action, runId, stepId, state, progress }; action is advance, pause, resume, reset. State is Investigating, Paused, Complete, Empty. View selection emits nothing.

## Keyboard interactions

Tab / Shift+Tab follows native view buttons, details/summary disclosures, and enabled actions. Enter / Space activates them. Completion moves focus to Reset when advancement becomes disabled. Other actions retain focus. No global shortcuts.

## Accessibility

Use native progress with a label, aria-current for the current check, aria-pressed for view buttons, and a polite atomic live status. Keep text labels for every state. Focus ring: 2px #6389ea outline with a 3px offset.

## Motion

Transitions use var(--motion-duration); prefers-reduced-motion: reduce disables them. No automatic advancement or typing effects.

## Responsive behavior

Panels stack below 860px. Below 560px use two metric columns, stacked header and full-width actions. Wrap long context and evidence.

## Notes for AI

Keep fixture, THINKING_STATE_SCHEMA and API in sync. Use deterministic synthetic Relay vocabulary: Maestro, Sessions, PR Auto-Pilot, ClickUp, worktrees. Preserve explicit review boundaries. Confidence is an evidence estimate. Production integration and approval must happen outside this demo.
