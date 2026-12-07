<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginUsageMeterDemo from './MarginUsageMeterDemo.vue'
import definition from './usage-meter.json'
import { USAGE_METER_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginUsageMeter from './usage-meter/MarginUsageMeter.vue'
import definition from './usage-meter/usage-meter.json'
import './margin-usage-meter.css'

<MarginUsageMeter :definition="definition" />`
const usageSnippet = `<MarginUsageMeter
  :definition="quotaSnapshot"
  @plan="({ agentId, runs, windows }) => reviewSchedule({ agentId, runs, windows })"
  @simulate="({ windows }) => console.log('Local estimate', windows)"
  @reset="() => console.log('Demo restored')"
/>`
const apiRows = [
  ['definition', 'Object prop; defaults to usage-meter.json. Replacing or deeply changing it restores local state.'],
  ['definition.type / title / subtitle', 'usage-meter discriminator and visible header copy.'],
  ['definition.windows[]', 'Unique id, label, unit, used ≥ 0, limit > 0, reset text, warningAt ratio (0–1). All numeric values must be finite.'],
  ['definition.agents[]', 'Unique id, label, detail, and costs: positive finite cost per run keyed by every window id.'],
  ['plan / simulate', 'Emits { agentId, windowId, runs, windows: [{ id, used, projected, limit }] }. Values are the pre-action snapshot and estimate.'],
  ['reset', 'No payload. Restores the supplied snapshot, first window and agent, and one planned run.'],
]
</script>

<template>
  <div class="mg-um-doc">
    <p>Usage meters for quota, run windows, and rate-limit planning across Relay agents. Compare current usage with a proposed batch before scheduling PR Auto-Pilot, ClickUp, or Maestro work.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" :schema-fields="USAGE_METER_SCHEMA"
      json-path=".vitepress/theme/usage-meter/usage-meter.json"
      :code-snippet="usageSnippet" structure-id="mg-um-structure" tabs-aria-label="Usage meter example">
      <MarginGuidePreview label="Relay · quota and run-window planner"><MarginUsageMeterDemo /></MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <ul><li>Show quota pressure before launching more agent work.</li><li>Compare a proposed batch against daily budgets, rolling request windows, and burst slots.</li><li>Explain which window blocks scheduling and when it resets.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Do not use this synthetic estimate as billing or provider enforcement.</li><li>Do not combine unrelated units in a single meter or show quota without a next step.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the usage-meter folder and CSS into a Vue 3 application. Load Margin tokens and set <code>data-tpl="margin"</code> on the document root for scoped styling.</p>
    <PrlCopyBlock label="Install usage meter" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Select a window, agent, and 1–8 planned runs. Estimates update immediately. Use this plan emits an intent without launching work; Simulate batch consumes local headroom across every window. Both actions are disabled when any quota would be exceeded. Reset demo restores the fixture, not provider quota. The snapshot has no timer or network requests.</p>
    <PrlCopyBlock label="Handle planning events" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>API</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, role] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ role }}</td></tr></tbody></table>
    <p>Empty windows or agents show an empty state. Healthy means below warningAt; Near limit means at or above warningAt; Exhausted means used ≥ limit. Over-limit values remain visible while the visual fill is clamped to 100%. Missing agent costs disable planning. Validate snapshot records before supplying them.</p>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves through window buttons, the agent select, batch slider, enabled actions, and reset in DOM order.</li><li>Enter / Space activates native buttons. Window buttons expose aria-pressed; they are not tabs.</li><li>Use native select keys to choose an agent. Arrow keys change the slider by one; Home / End selects 1 / 8.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>The meter exposes a window label, minimum, maximum, current value, and unit-bearing value text. Status and remaining quota are written out alongside color.</li><li>Controls have visible wrapping labels. Native disabled buttons prevent invalid submissions.</li><li>A polite, atomic status region announces action results. Focus stays on the activated control unless it becomes disabled; normal Tab navigation continues to the next enabled control.</li><li>Focus uses a 2px <code>#6389ea</code> outline with a 3px offset.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The quota surface and planner sit side by side on desktop and stack below 860px. Below 560px the header, footer, and actions stack; quota rows wrap and controls remain within the viewport.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep this JSON, schema, and agent instructions aligned. Use unique ids, finite numeric quotas, explicit units, and a positive cost for every agent/window pair.</li><li>Gate batches against all windows, even when a different window is selected. Selection only changes the detail view.</li><li>Preserve synthetic labeling. Production integrations must revalidate current provider quotas before scheduling; a plan event is only an intent.</li><li>Reset labels are snapshot copy, not live countdowns. Supply a fresh definition to reconcile external usage.</li></ul>
  </div>
</template>
