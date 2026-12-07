<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginNumberTickerDemo from './MarginNumberTickerDemo.vue'
import definition from './number-ticker.json'
import { NUMBER_TICKER_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginNumberTicker from './number-ticker/MarginNumberTicker.vue'
import definition from './number-ticker/number-ticker.json'
import './margin-number-ticker.css'

<MarginNumberTicker :definition="definition" />`
const usageSnippet = `<MarginNumberTicker
  :definition="definition"
  @change="({ snapshotId, index, values }) => recordSnapshot(snapshotId, index, values)"
/>`
const apiRows = [
  ['definition', 'Object; defaults to the bundled number-ticker.json. Replace it to reset playback to the baseline.'],
  ['definition.type', 'The number-ticker discriminator.'],
  ['definition.meta', 'Header strings: eyebrow, title, subtitle.'],
  ['definition.metrics[]', 'Unique id, visible label, detail, optional positive integer capacity. Values are counts of active items.'],
  ['definition.snapshots[]', 'Ordered records with unique id, label, reason, and values keyed by every metric id. Empty array shows an empty state.'],
  ['values', 'Finite nonnegative safe integers. When capacity is set, values must not exceed it. Use fresh definition objects for incoming data.'],
  ['change', 'Emitted only on navigation with { snapshotId, index, values }; values is a copy. No network requests or timers.'],
]
</script>

<template>
  <div class="mg-nt-doc">
    <p>A number ticker for Relay Hoy KPI cards. Small state changes stay legible, with exact counts, signed deltas, and a reason for every snapshot.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/number-ticker/number-ticker.json"
      :schema-fields="NUMBER_TICKER_SCHEMA"
      code-snippet='<MarginNumberTicker :definition="definition" @change="handleChange" />'
      structure-id="mg-nt-structure"
      tabs-aria-label="Number ticker example"
    >
      <MarginGuidePreview label="Relay · Hoy · synthetic KPI snapshots">
        <MarginNumberTickerDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul><li>Show small changes in queue size, approvals, or active worker slots on Hoy.</li><li>Pair exact counts with an explanation so operators can understand movement without a chart.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Do not animate a rapidly changing feed that cannot be read comfortably.</li><li>Use a chart for history, trends, or comparisons across time. This count API does not format money or percentages.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the number-ticker directory and CSS into a Vue 3 surface. Import the CSS once. Set <code>data-tpl="margin"</code> on the HTML root, and provide Margin surface, ink, muted, line, soft and motion tokens. The guide preview supplies light and dark tokens.</p>
    <PrlCopyBlock label="Install number ticker" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Previous snapshot and Next snapshot step through the fixture. Reset returns to the baseline. The first snapshot displays “No change”; later deltas compare with the preceding chronological snapshot, even when navigating backwards. Positive and negative deltas describe arithmetic, not success or failure.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>Field</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, description] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ description }}</td></tr></tbody></table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves between enabled native buttons in DOM order.</li><li>Enter / Space activates Previous snapshot, Next snapshot or Reset. Boundary actions are disabled. KPI cards are read-only and do not receive keyboard focus.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>Visual rolling digits are aria-hidden; each value has a stable accessible name with its capacity when present.</li><li>A single polite, atomic status announces the final snapshot, counts, deltas and reason after navigation. No intermediate animation frames are announced.</li><li>Signs and “No change” convey direction without color. Focus uses a 2px <code>#6389ea</code> outline and 3px offset.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below. Digit rolls use <code>var(--motion-duration)</code> on changed columns only; snapshot entrances still stagger via the shared preview motion layer.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Three cards form a desktop row and collapse to one column below 860px. Below 560px the header and controls stack, with full-width buttons. Counts use tabular numerals; keep KPI values short enough for a card.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep JSON, NUMBER_TICKER_SCHEMA and agent instructions aligned. Preserve the canonical route <code>/margin/number-ticker</code>.</li><li>Use deterministic synthetic Relay labels: Hoy, PR Auto-Pilot, General Tasks and worktrees. Do not imply a live connection.</li><li>Validate counts and unique ids before passing a definition. Do not mutate the fixture or infer a favorable outcome from the delta sign.</li></ul>
  </div>
</template>
