<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginPlanVsActualDemo from './MarginPlanVsActualDemo.vue'
import definition from './plan-vs-actual.json'
import { PLAN_VS_ACTUAL_SCHEMA } from '../margin-example-schemas.mjs'
const installSnippet = `import MarginPlanVsActual from './plan-vs-actual/MarginPlanVsActual.vue'
import definition from './plan-vs-actual/plan-vs-actual.json'
import './margin-plan-vs-actual.css'

<MarginPlanVsActual :definition="definition" />`
const usageSnippet = `<MarginPlanVsActual
  :definition="definition"
  @select="({ stepId, status }) => inspectStep(stepId, status)"
  @filter-change="({ driftOnly }) => rememberFilter(driftOnly)"
/>`
</script>
<template>
  <div class="mg-pva-doc">
    <p>A plan-vs-actual pattern for comparing the intended path with what the agent really did.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" :schema-fields="PLAN_VS_ACTUAL_SCHEMA"
      json-path=".vitepress/theme/plan-vs-actual/plan-vs-actual.json"
      :code-snippet="usageSnippet" structure-id="mg-pva-structure" tabs-aria-label="Plan vs actual">
      <MarginGuidePreview label="Relay · Tasks / Plans · Synthetic execution drift">
        <MarginPlanVsActualDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <p>Review drift between a planned implementation path and actual execution in Relay Tasks / Plans. Explain added recovery work, skipped verification, and an approval pause with concrete evidence.</p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>Do not fabricate precision when a plan never existed. Use a session log for unstructured exploration; use an approval gate when the operator must authorize an action.</p>
    <h2 id="installation">Installation</h2>
    <p>Import the component and JSON fixture, plus margin-plan-vs-actual.css. Mount within the Margin token scope (html[data-tpl=&quot;margin&quot;]). The definition defaults to the bundled synthetic fixture.</p>
    <PrlCopyBlock label="Installation" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Select a comparison row to inspect its reason and evidence. Show drift only hides matched records. Reset view clears the filter, selects the first record, and closes the timeline. Execution timeline expands the chronological observed steps. All controls operate locally.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead><tr><th>API</th><th>Contract</th></tr></thead>
      <tbody>
        <tr><td><code>definition</code></td><td>Object, defaults to the bundled JSON. Replace as a whole when switching runs.</td></tr>
        <tr><td><code>theme</code></td><td>String, defaults to margin. Sets a data attribute; CSS requires html[data-tpl="margin"].</td></tr>
        <tr><td><code>run</code></td><td>title, task, session, worktree, state, summary, nextAction.</td></tr>
        <tr><td><code>steps[]</code></td><td>Unique id, status, planned, actual, reason, evidence; ordered by execution.</td></tr>
        <tr><td><code>status</code></td><td>matched, added, skipped, pending. Every non-matched record counts as drift.</td></tr>
        <tr><td><code>planned</code></td><td>{ title, minutes } or null for added work.</td></tr>
        <tr><td><code>actual</code></td><td>{ title, minutes, at } or null for skipped/pending work. Minutes are nonnegative effort; at is display-only local time.</td></tr>
        <tr><td><code>select</code></td><td>Emits { stepId, status } on row activation.</td></tr>
        <tr><td><code>filter-change</code></td><td>Emits { driftOnly } on checkbox changes and reset.</td></tr>
      </tbody>
    </table>
    <p>Initial selection and definition replacement do not emit events. No network request or approval is performed.</p>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab moves through the labeled checkbox, reset button, row buttons, and timeline disclosure. Space toggles the checkbox. Enter / Space activates row buttons, reset, and the native summary disclosure. Focus stays on the activated control; there are no global shortcuts.</p>
    <h2 id="accessibility">Accessibility</h2>
    <p>Native buttons expose aria-pressed selection. A visible checkbox label names the filter. Text labels distinguish On plan, Added step, Skipped, and Paused without relying on color. Polite live regions announce the visible count and selected evidence. Native details/summary exposes disclosure state. The Margin focus ring is 2px #6389ea with a 3px offset. Empty runs and filters have explicit messages.</p>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Desktop pairs intended and observed execution in two columns. Below 860px each pair stacks with visible lane labels. Below 560px metrics and header stack and reset spans the available width. Long worktree and evidence strings wrap without horizontal scrolling.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Keep JSON, schema, component API, and agent instructions synchronized. Preserve the original plan when recording drift; added work has no planned budget and skipped work has no actual execution. Drift counts every non-matched record, including approval pauses. Observed effort excludes waiting time and does not claim completed full-suite coverage. Use realistic synthetic Relay labels and evidence; never infer approval or publish from selection. Supply an empty steps array when no plan exists, and do not manufacture comparisons.</p>
  </div>
</template>
