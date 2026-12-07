# Flow builder — agent instructions

## Preview / Code

Route: `/margin/flow-builder`. Render `.vitepress/theme/flow-builder/MarginFlowBuilder.vue` with `flow-builder/flow-builder.json`. The dedicated demo is hosted by MarginExampleTabs in MarginFlowBuilderDoc.vue.

## When to use

Author or inspect automation flows visually. Show PR Auto-Pilot trigger, condition, action, and explicit no-match paths with realistic synthetic Relay events.

## When not to use

Use a toggle for tiny settings and a full graph editor for arbitrary branching or loops. Never hide advanced validation errors.

## Installation

```vue
import MarginFlowBuilder from '../.vitepress/theme/flow-builder/MarginFlowBuilder.vue'
import definition from '../.vitepress/theme/flow-builder/flow-builder.json'
import '../.vitepress/theme/margin-flow-builder.css'

<MarginFlowBuilder :definition="definition" />
```

Mount inside `html[data-tpl='margin']` with Margin design tokens.

## Usage

Select a block, switch Inspect to Edit, update properties, and choose Test rule. Save draft emits a snapshot; the host owns review, persistence, authorization, and enabling. Reset restores the supplied definition. Replacing the immutable definition prop reloads the draft. Neither action writes to GitHub or ClickUp.

```vue
<MarginFlowBuilder :definition="definition" @save="({ flow }) => reviewDraft(flow)" @simulate="showDryRun" />
```

## API reference

- `definition`: complete object (default fixture), with `type: flow-builder`, `meta` (eyebrow, title, subtitle), `flow`, `options`, `scenarios`.
- `flow`: id, name, repo, blocks; exactly three ordered blocks with id equal to kind: trigger, condition, action. Each has independently editable label and operation value.
- `options`: catalogs by kind containing value, label, detail. Supported operations: pr-merged / pr-opened; task-linked / checks-passed; complete-and-notify / notify. Do not add new operations without extending evaluation.
- `scenarios`: id, label, pr, event, taskLinked, checksPassed. Empty scenarios disable testing.
- `theme`: string, default margin, exposed as data-theme; styling uses the outer Margin scope.
- `save`: `{ flow }`, isolated snapshot; unavailable in Inspect or with invalid labels/operations. Does not acknowledge persistence.
- `simulate`: `{ flow, scenarioId, outcomes, summary }`; outcomes have id and status. Trigger mismatch skips downstream blocks; failed condition blocks actions. Completing a task additionally requires a linked task.

## Keyboard interactions

- Tab / Shift+Tab: move through modes, blocks, properties, test controls.
- Enter / Space: activate a button. Native select arrow keys choose options.
- Cmd/Ctrl+Enter: test a valid rule while focus is within this component.

## Accessibility

Use visible field labels, aria-pressed buttons, an ordered block list, role=alert validation, and polite live status feedback. Preserve the 2px #6389ea focus ring with a 3px offset. Keep state text alongside color. Inspect keeps text inputs readonly and operation selects disabled.

## Motion

Transitions use var(--motion-duration); disable them under prefers-reduced-motion: reduce. Do not animate simulation text or move focus on outcomes.

## Responsive behavior

Canvas and inspector stack below 860px. Header and test controls stack below 560px; fields and copy fit without horizontal scrolling.

## Notes for AI

Keep FLOW_BUILDER_SCHEMA in margin-example-schemas.mjs aligned with the fixture and API. Preserve the fixed topology and deterministic no-match exit. Never mutate definition or call external services. Draft and scenario changes invalidate old outcomes. Use synthetic identifiers only.
