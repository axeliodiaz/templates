<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginFallbackChainDemo from './MarginFallbackChainDemo.vue'
import definition from './fallback-chain.json'
import { FALLBACK_CHAIN_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginFallbackChain from './fallback-chain/MarginFallbackChain.vue'
import definition from './fallback-chain/fallback-chain.json'
import './margin-fallback-chain.css'

<!-- Mount inside a Margin surface: html[data-tpl="margin"] -->
<MarginFallbackChain :definition="definition" />`
const usageSnippet = `<MarginFallbackChain
  :definition="definition"
  theme="margin"
  @change="recordSimulation"
  @review="handleDemoReviewRequest"
/>`
const apiRows = [
  ['definition', 'Object; defaults to fallback-chain.json. Supply the complete contract shown in Structure. Replacing or editing it resets the simulation.'],
  ['theme', 'String; defaults to margin. Sets data-theme for host integration; Margin tokens supply the visual theme.'],
  ['definition.run', 'id, task, worktree, context, defaultScenario. The scenario id must exist in scenarios.'],
  ['definition.stages', 'Exactly three ordered policies: primary, secondary, final-safe. Each has id, label, target, purpose, capabilities[], limitation, budget.'],
  ['definition.scenarios', 'Unique id and label plus three outcomes and three reasons aligned with stages. Primary: success/failed; secondary: success/failed/blocked/skipped; final: stopped/skipped. Success and stopped are terminal; unreachable stages must be skipped.'],
  ['change', 'Emits { runId, scenarioId, stageId, status } on advance, reset, scenario change, or definition change. Reset uses stageId: null and status: ready.'],
  ['review', 'Same payload with status: stopped; emitted once per stopped simulation when Request human review is activated. It performs no external action.'],
]
</script>

<template>
  <div class="mg-fc-doc">
    <p>A fallback-chain pattern for Relay PR Auto-Pilot: inspect the primary path, a reduced-capability recovery, and the final safe stop. All run data is synthetic.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/fallback-chain/fallback-chain.json" :schema-fields="FALLBACK_CHAIN_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-fc-structure" tabs-aria-label="Fallback chain example">
      <MarginGuidePreview label="Relay · Reliability · deterministic recovery simulation">
        <MarginFallbackChainDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul><li>Explain what happens if a model, tool, or run path fails.</li><li>Show operators the exact loss of capability during recovery and the final stop condition.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Do not present reduced capability as equivalent to the primary path.</li><li>Use execution telemetry for live provider health; this example demonstrates policy with synthetic state.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the fallback-chain directory and its stylesheet. Vue 3 is required. Mount under <code>html[data-tpl="margin"]</code> with Margin surface, ink, muted, line, soft, and motion tokens.</p>
    <PrlCopyBlock label="Install fallback chain" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Choose a failure scenario, start the simulation, then try each next path. Select any stage to inspect its capability boundary without changing execution. Reset returns to ready; changing scenario also resets. A successful path skips the remainder. A final stop only enables a demo review request.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>API</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, description] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ description }}</td></tr></tbody></table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves through scenario selection, actions, stage buttons, and the review request in DOM order.</li><li>Enter / Space activates a focused button. Native select arrow keys choose a scenario and reset the run.</li><li>No global shortcuts or automatic focus movement. Disabled actions cannot advance a terminal run.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>A visible label names the native scenario select. Ordered paths use an ordered list; stage buttons expose selection with aria-pressed.</li><li>Text labels distinguish failed, blocked, stopped, success, skipped, next, and waiting states independently of color.</li><li>A polite, atomic status region announces the outcome and reason. Focus remains on the activated control.</li><li>Focus ring: 2px <code>#6389ea</code> outline with a 3px offset. Buttons have at least 44px targets.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The chain and policy panel share two columns on desktop and collapse below 860px. Below 560px controls and outcomes stack. Labels wrap, and grid children can shrink without horizontal scrolling.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep the fixture, FALLBACK_CHAIN_SCHEMA, event payloads, and agent instructions aligned.</li><li>Never advance after success or stopped. Inspection must not mutate run progress. Never retry automatically at the final safe path.</li><li>Preserve the Relay vocabulary: Hoy, Sessions, Maestro, PR Auto-Pilot, and worktrees. Provider names are illustrative synthetic labels.</li><li>Keep demo events separate from real execution. A review request does not authorize tool execution, publishing, or merging.</li></ul>
  </div>
</template>
