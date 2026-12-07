# Agent ledger — agent instructions

## Preview / Code

Route: `/margin/agent-ledger`

Render `MarginAgentLedger.vue` from `.vitepress/theme/agent-ledger/agent-ledger.json`. Use `MarginExampleTabs` and `MarginGuidePreview` for documentation previews.

## When to use

- Audit per-run agent cost, tokens, and ownership across Relay Sessions.
- Compare expensive runs with their outcomes, including failed runs that still incurred usage.

## When not to use

Use a billing system for invoices, tax, credits, and reconciliation. Preserve exact values and cost sources when adding charts.

## Installation

```vue
import definition from '../.vitepress/theme/agent-ledger/agent-ledger.json'
import MarginAgentLedger from '../.vitepress/theme/agent-ledger/MarginAgentLedger.vue'
import '../.vitepress/theme/margin-agent-ledger.css'

<MarginAgentLedger :definition="definition" />
```

## Usage

Search by title, run ID, project, or model. Combine owner and status filters, sort by newest or highest cost, and select a run for its receipt. Reset restores all filters and newest-first ordering. Totals always describe the visible runs.

```vue
<MarginAgentLedger :definition="definition" @select="({ runId }) => inspectRun(runId)" />
```

## API reference

`definition`: Object prop, default bundled JSON. Local filters and selection. `select`: emits `{ runId }` on explicit row activation only. Automatic selection after filtering emits nothing.

- `type`: Discriminator `agent-ledger`.
- `ledger.date`: Snapshot date in YYYY-MM-DD format; timestamps are UTC.
- `ledger.subtitle`: Visible description of the ledger.
- `ledger.costSource`: Source, currency, and exclusions for reported costs.
- `ledger.runs`: Run records with unique id, title, project, owner, workflow, model, inputTokens, outputTokens, costUsd, status, outcome, worktree, and startedAt.
- `ledger.runs[].status`: Completed, Failed, or Running. Running costs are provisional.
- `ledger.runs[].costUsd`: Nonnegative reported USD amount; never inferred from tokens.
- `ledger.runs[].startedAt`: ISO 8601 UTC timestamp, used for newest-first ordering.

Run IDs are unique; token counts are nonnegative integers and costs nonnegative USD numbers. Empty runs arrays are supported.

## Keyboard interactions

- Tab / Shift+Tab moves through search, native selects, reset, and run buttons.
- Enter / Space activates a run or reset button. Native selects support arrow keys.
- Selection stays within the filtered list and falls back to its first row when necessary.

## Accessibility

- Inputs have visible wrapping labels. Run buttons expose selection through aria-pressed; status uses text.
- A polite live region announces visible count and spend. The receipt is a labeled aside with a description list.
- Focus uses a 2px #6389ea outline with a 3px offset. Filtering leaves focus in the active control.
- No matching runs shows a clear-filters action; an empty snapshot uses the same empty state.

## Motion

Control border and fill transitions use var(--motion-duration). Under prefers-reduced-motion: reduce, transitions are disabled. Numeric totals and receipt changes are immediate.

## Responsive behavior

The run list and receipt share two columns on desktop and collapse below 860px. Below 560px the summary and header stack; rows wrap. Long identifiers wrap and controls remain within their container.

## Notes for AI

- Keep the JSON, schema, API, and agent instructions aligned. Preserve Relay terms: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks, and worktrees.
- All records are synthetic; costs are fixture receipts, not current model prices. Keep USD units, input/output tokens, ownership, and cost source visible.
- Include Failed usage in totals; mark Running usage provisional. Never derive prices from token counts or present a filtered total as an invoice.
