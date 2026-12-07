<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginAgentLedgerDemo from './MarginAgentLedgerDemo.vue'
import definition from './agent-ledger.json'
import { AGENT_LEDGER_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import definition from '../.vitepress/theme/agent-ledger/agent-ledger.json'
import MarginAgentLedger from '../.vitepress/theme/agent-ledger/MarginAgentLedger.vue'
import '../.vitepress/theme/margin-agent-ledger.css'

<MarginAgentLedger :definition="definition" />`
const usageSnippet = `<MarginAgentLedger :definition="definition" @select="({ runId }) => inspectRun(runId)" />`
</script>

<template>
  <div class="mg-ledger-doc">
    <p>Exact per-run accounting for Relay, with ownership and a receipt behind every amount. This is a synthetic snapshot, with no billing service connected.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/agent-ledger/agent-ledger.json" :schema-fields="AGENT_LEDGER_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-ledger-structure" tabs-aria-label="Agent ledger">
      <MarginGuidePreview label="Relay · Per-run cost receipts">
        <MarginAgentLedgerDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul><li>Audit per-run agent cost, tokens, and ownership across Relay Sessions.</li><li>Compare expensive runs with their outcomes, including failed runs that still incurred usage.</li></ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <p>Use a billing system for invoices, tax, credits, and reconciliation. Preserve exact values and cost sources when adding charts.</p>

    <h2 id="installation">Installation</h2>
    <PrlCopyBlock label="Install the agent ledger" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Search by title, run ID, project, or model. Combine owner and status filters, sort by newest or highest cost, and select a run for its receipt. Reset restores all filters and newest-first ordering. Totals always describe the visible runs.</p><PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <p><code>definition</code> is an Object prop defaulting to the bundled JSON fixture. It contains <code>type: agent-ledger</code> and <code>ledger</code> with the fields below. The <code>select</code> event emits <code>{ runId }</code> only on explicit row activation; automatic selection after filtering emits nothing. Filters and selection are local state.</p><table><thead><tr><th>Field</th><th>Contract</th></tr></thead><tbody><tr v-for="row in AGENT_LEDGER_SCHEMA" :key="row.field"><td><code>{{ row.field }}</code></td><td>{{ row.role }}</td></tr></tbody></table><p>Run IDs must be unique. Token counts are nonnegative integers, costs are nonnegative USD numbers, and timestamps use UTC. An empty runs array is supported.</p>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves through search, native selects, reset, and run buttons.</li><li>Enter / Space activates a run or reset button. Native selects support arrow keys.</li><li>Selection stays within the filtered list and falls back to its first row when necessary.</li></ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul><li>Inputs have visible wrapping labels. Run buttons expose selection through <code>aria-pressed</code>; status uses text.</li><li>A polite live region announces visible count and spend. The receipt is a labeled aside with a description list.</li><li>Focus uses a 2px <code>#6389ea</code> outline with a 3px offset. Filtering leaves focus in the active control.</li><li>No matching runs shows a clear-filters action; an empty snapshot uses the same empty state.</li></ul>

    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The run list and receipt share two columns on desktop and collapse below 860px. Below 560px the summary and header stack; rows wrap. Long identifiers wrap and controls remain within their container.</p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep the JSON, schema, API, and agent instructions aligned. Preserve Relay terms: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks, and worktrees.</li><li>All records are synthetic; costs are fixture receipts, not current model prices. Keep USD units, input/output tokens, ownership, and cost source visible.</li><li>Include Failed usage in totals; mark Running usage provisional. Never derive prices from token counts or present a filtered total as an invoice.</li></ul>
  </div>
</template>
