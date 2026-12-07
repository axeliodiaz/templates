<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginAgentObservabilityDemo from './MarginAgentObservabilityDemo.vue'
import definition from './agent-observability.json'
import { AGENT_OBSERVABILITY_SCHEMA } from '../margin-example-schemas.mjs'
const installSnippet = `import MarginAgentObservability from '../.vitepress/theme/agent-observability/MarginAgentObservability.vue'
import definition from '../.vitepress/theme/agent-observability/agent-observability.json'
import '../.vitepress/theme/margin-agent-observability.css'

<MarginAgentObservability :definition="definition" />`
const usageSnippet = `<MarginAgentObservability :definition="definition" @select-span="({ runId, spanId }) => inspectSpan(runId, spanId)" />`
</script>

<template>
  <div class="mg-ao-doc">
    <p>Time split, trace waterfall, and cost waterfall patterns for understanding where agent runs spend time and money.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/agent-observability/agent-observability.json"
      :schema-fields="AGENT_OBSERVABILITY_SCHEMA" :code-snippet="usageSnippet"
      structure-id="mg-ao-structure" tabs-aria-label="Agent observability">
      <MarginGuidePreview label="Relay · Trace and cost waterfalls"><MarginAgentObservabilityDemo /></MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <p>Compare context gathering, model reasoning, and verification in a Relay session. Inspect an individual step to decide what to optimize next.</p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>Do not use this leaf-span contract for nested or parallel traces: summed durations would double count elapsed time. Use Agent Flame Graph for hierarchical exploration. Do not mix currencies in one waterfall.</p>
    <h2 id="installation">Installation</h2>
    <p>Import the component, JSON fixture, and margin-agent-observability.css. Mount within the Margin token scope (html[data-tpl="margin"]); provide --surface, --bg, --ink, --muted, --line, and --soft for custom themes.</p>
    <PrlCopyBlock label="Installation" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Choose a Session and Phase, switch between Trace waterfall and Cost waterfall, then select a span. Filtering preserves full-run totals and offsets. Changing session resets the phase; selection falls back to the first visible span. Empty runs and empty span lists render explanatory states.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <p>definition: Object, defaults to agent-observability.json. Its type is agent-observability and runs is an array of { id, title, status, context, durationMs, spans }. Each span has { id, name, phase, kind, startMs, durationMs, costUsd, tokens, detail, status }. Use unique run ids and unique span ids per run. Times are milliseconds; costUsd is incremental USD; tokens is an integer. Runs have positive durationMs. All numeric fields are finite and non-negative. Ordered, non-overlapping leaf spans partition the run duration. Empty arrays are supported. The select-span event emits { runId, spanId } on explicit span activation; automatic fallback selection emits nothing. There are no network requests or global shortcuts.</p>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab follows session, phase, metric buttons, and span buttons in DOM order. Native select keyboard behavior applies (arrow keys and platform confirmation). Enter / Space activates buttons. Every metric and span button remains in the tab order; these are pressed buttons, not ARIA tabs.</p>
    <h2 id="accessibility">Accessibility</h2>
    <p>Controls have visible labels. Buttons expose aria-pressed. A polite role=status announces visible span count and selection. Status, duration, cost, and tokens appear as text; decorative bars are aria-hidden. Focus uses a 2px #6389ea outline with a 3px offset. No information depends on hover or color.</p>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Below 860px the waterfall and details collapse into one column. Below 560px controls stack and metrics use two columns. Long labels wrap; bars keep their proportional full-run scale without horizontal scrolling.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Keep derived totals and the JSON fixture aligned. The reference run is 258 seconds and $0.74; time split rounds to 29%, 47%, and 24%. Cost waterfall bars accumulate all prior costs in original trace order, including hidden phases. Zero-cost spans retain a labeled row. Preserve the synthetic-demo notice and never imply these sessions are live telemetry.</p>
  </div>
</template>
