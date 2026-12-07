<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginSegmentedControlDemo from './MarginSegmentedControlDemo.vue'
import definition from './segmented-control.json'
import { SEGMENTED_CONTROL_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginSegmentedControl from './MarginSegmentedControl.vue'
import definition from './segmented-control.json'
import '../margin-segmented-control.css'`
const usageSnippet = `<MarginSegmentedControl :definition="definition" @change="({ groupId, optionId }) => setView(groupId, optionId)" />`
</script>

<template>
  <div class="mg-sc-doc">
    <p>Compact view switching for Relay: explore the same workspace without losing context.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/segmented-control/segmented-control.json"
      :schema-fields="SEGMENTED_CONTROL_SCHEMA" :code-snippet="usageSnippet"
      structure-id="mg-sc-structure" tabs-aria-label="Segmented control documentation">
      <MarginGuidePreview label="Relay · Shared controls">
        <MarginSegmentedControlDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <p>Switch between a small number of mutually exclusive views. Use these context-preserving filters for Hoy, a Session transcript, or the PR inbox.</p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>Use a menu for long lists. Keep destructive or confirmatory actions outside segmented groups; use navigation links for different pages.</p>
    <h2 id="installation">Installation</h2>
    <p>Import MarginSegmentedControl.vue, segmented-control.json, and margin-segmented-control.css. Mount within the Margin token surface (html[data-tpl="margin"] and a .lab preview shell).</p>
    <PrlCopyBlock label="Installation" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Each group owns its selection. Density changes spacing while keeping 44px targets; Show counts toggles optional status counts. Selection stays local and emits a change event for the host.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead><tr><th>API</th><th>Contract</th></tr></thead>
      <tbody>
        <tr><td><code>definition</code></td><td>Object prop; defaults to the bundled synthetic fixture.</td></tr>
        <tr><td><code>definition.meta</code></td><td>Header eyebrow, title and subtitle strings.</td></tr>
        <tr><td><code>definition.groups[]</code></td><td>Unique id, visible label, description, selected option id, and options array.</td></tr>
        <tr><td><code>groups[].options[]</code></td><td>Unique id, label, optional glyph/count/disabled, panel title, summary, and items string array. Keep zero counts.</td></tr>
        <tr><td><code>definition.footerNote</code></td><td>Visible synthetic-data notice.</td></tr>
        <tr><td><code>change</code></td><td>Emits { groupId, optionId } when an enabled selection changes. Reselecting emits nothing.</td></tr>
      </tbody>
    </table>
    <p>Definition changes reset selections. An invalid or disabled default falls back to the first enabled option. Empty or fully disabled groups have no selected option. The component owns selection; the event lets the host observe changes.</p>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab enters and leaves each group through its selected option. ArrowLeft / ArrowRight and ArrowUp / ArrowDown move and select, wrapping and skipping disabled options. Home / End selects the first / last enabled option. Enter / Space selects a focused native button. Focus remains in the group.</p>
    <h2 id="accessibility">Accessibility</h2>
    <p>Named radiogroups expose one aria-checked radio with tabindex 0. Other radios use tabindex -1; disabled options are native disabled buttons. aria-controls links each choice to a labeled region; polite live feedback announces the current panel. Counts remain text, icons are decorative, and labels stay visible. Focus uses a 2px #6389ea outline with a 3px offset. Instance-specific IDs allow multiple demos on one page.</p>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Two columns collapse to one below 860px. Below 560px segments wrap and share the available width. Labels remain visible and targets stay at least 44px high, including Compact density.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Preserve independent groups and the JSON / API contract. Use deterministic Relay synthetic data, keep disabled options unselectable, retain zero counts and empty states, and never send requests to Maestro, ClickUp, or PR Auto-Pilot from the preview.</p>
  </div>
</template>
