# Approval gates — agent instructions

## Preview / Code

Route: `/margin/approval-gates`. Render `.vitepress/theme/approval-gates/MarginApprovalGates.vue` with `approval-gates.json` from that same folder. Use `MarginApprovalGatesDoc.vue`, `MarginExampleTabs`, and the demo wrapper for the documentation preview. All records are synthetic; no external action runs.

## When to use

- Pause PR Auto-Pilot before merging a specific GitHub revision.
- Review a comment batch or task completion with the exact target, action, and consequence visible.
- Offer approve, reject, or ask for changes in a decision inbox.

## When not to use

- Informational notices or actions without a known scope.
- Server authorization or a substitute for host permission and revision validation.

## Installation

```vue
import definition from '../.vitepress/theme/approval-gates/approval-gates.json'
import MarginApprovalGates from '../.vitepress/theme/approval-gates/MarginApprovalGates.vue'
import '../.vitepress/theme/margin-approval-gates.css'

<MarginApprovalGates :definition="definition" />
```

Load Margin tokens inside `html[data-tpl="margin"]`.

## Usage

```vue
<MarginApprovalGates :definition="definition" theme="margin" @decision="handleDecision" />
```

Approval requires all checks to pass and explicit checkbox confirmation. Reject and Ask for changes require a nonempty trimmed note. Decisions lock the request; All, Pending, and Decided filter the inbox. The demo's Reset synthetic inbox remounts the fixture. Empty filters show an empty state.

## API reference

- `definition`: object, defaults to `approval-gates.json`; replacing the object resets local selection, decisions, note, and confirmation. Nested mutations do not trigger a reset. The input is never mutated.
- `theme`: string, default `margin`, rendered as `data-theme`.
- `definition.type`: `approval-gates`. `meta`: `eyebrow`, `title`, `subtitle` strings.
- `definition.requests[]`: required `id`, `revision`, `title`, `source`, `requestedBy`, `requestedAt`, `risk`, `target`, `action`, `consequence`, `summary`, `checks`, `evidence`, `status`, `note`. IDs are unique; revisions are immutable.
- `checks`: `{ label: string, passed: boolean }[]`; all must pass to approve. Empty arrays mean no prerequisites. `evidence`: string[].
- `status`: `pending | approved | rejected | changes-requested`. Only pending requests accept decisions.
- `decision` event: `{ id, revision, decision, note }`, once per request. `decision` is `approved | rejected | changes-requested`; `note` is trimmed and required for the latter two.

## Keyboard interactions

- Tab / Shift+Tab: filters, cards, evidence, note, confirmation, and actions in DOM order.
- Enter / Space: native button and evidence summary activation; Space toggles the checkbox.
- Escape inside the form clears confirmation and never submits.
- After a decision, focus moves to the selected brief or the inbox surface if empty. No global shortcuts.

## Accessibility

- Native button groups use `aria-pressed` for filters and card selection.
- Visible labels identify note and confirmation; adjacent guidance explains disabled actions.
- Text states Passed, Blocked, Approved, Rejected, and Changes requested convey meaning without color.
- A polite atomic live status announces decisions. No focus trap.
- Preserve the 2px `#6389ea` focus outline with a 3px offset.

## Motion

Transitions use `var(--motion-duration)` and are removed under `prefers-reduced-motion: reduce`. Decision and count updates are immediate. Never add auto-expiry or automatic approval.

## Responsive behavior

Two columns collapse below 860px. Below 560px, header and scope stack and action buttons fill the width. Long targets and revisions wrap without horizontal scroll.

## Notes for AI

- Synchronize `APPROVAL_GATES_SCHEMA` in `.vitepress/theme/margin-example-schemas.mjs`, the JSON fixture, and the component API.
- Changed scope needs a new unique request and fresh approval. Never reuse approval across revisions.
- The host persists the audit trail, validates permissions and freshness, prevents duplicate execution, and displays execution success or failure separately.
- The component emits local intent only. Preserve the synthetic notice, explicit consequences, prerequisite checks, required reasons, and locked decision receipts.
