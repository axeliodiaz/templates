<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginAutonomyDialDemo from './MarginAutonomyDialDemo.vue'
import definition from './autonomy-dial.json'
import { AUTONOMY_DIAL_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginAutonomyDial from './autonomy-dial/MarginAutonomyDial.vue'
import definition from './autonomy-dial/autonomy-dial.json'
import './margin-autonomy-dial.css'

<MarginAutonomyDial :definition="definition" />`
const usageSnippet = `<MarginAutonomyDial
  :definition="definition"
  @apply="({ runId, previousMode, mode, acknowledged }) => recordPolicy({ runId, previousMode, mode, acknowledged })"
/>`
const apiRows = [
  ['definition', 'Object prop; defaults to autonomy-dial.json. Replace the object to reset the preview to Dry run.'],
  ['definition.type', 'Discriminator: autonomy-dial.'],
  ['definition.run', 'Synthetic run context: id, repository, pr, title, worktree, rulesEnabled, checks.'],
  ['definition.modes[]', 'Exactly dry-run, assisted, live in that order. Each has id, label, tagline, summary, actions (label/policy), and warning.'],
  ['definition.guardrails[]', 'Non-empty list of id, label, passed (boolean), detail. Every guardrail must pass before applying Live.'],
  ['apply', 'Emits { runId, previousMode, mode, acknowledged } only on explicit Apply. Mode is dry-run, assisted, or live; acknowledged is true only for Live.'],
]
</script>

<template>
  <div>
    <p>A clear autonomy dial for dry-run, assisted, and live execution modes in PR Auto-Pilot. Compare permissions before applying a policy to a synthetic Relay run.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/autonomy-dial/autonomy-dial.json" :schema-fields="AUTONOMY_DIAL_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-ad-structure" tabs-aria-label="Autonomy dial example">
      <MarginGuidePreview label="Relay · PR Auto-Pilot autonomy">
        <MarginAutonomyDialDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul><li>Let an operator choose how far PR Auto-Pilot can act for a specific run.</li><li>Compare read-only simulation, approved writes, and enabled live rules before execution.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Do not hide autonomy mode inside a settings drawer.</li><li>Do not use this preview as a backend authorization gate or as approval for destructive actions.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the autonomy-dial folder and CSS into a Vue 3.5+ Margin surface. The stylesheet expects an ancestor html[data-tpl='margin'] and Margin color tokens.</p>
    <PrlCopyBlock label="Install the autonomy dial" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Select a mode to compare its permissions. Apply changes the local preview and emits an event; Discard restores the applied selection. No network or worker execution occurs. A host must revalidate permissions and current PR head before executing anything.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>Field</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, role] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ role }}</td></tr></tbody></table>
    <p>Dry run is always the initial applied policy. Live requires a fresh acknowledgment on every selection and all guardrails passing. Failed guardrails block Live only; returning to Dry run remains available. Replacing definition resets the run; changes to guardrail booleans are reactive.</p>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab move through the native radio group, acknowledgment, and enabled buttons in DOM order.</li><li>Arrow keys move and select within the native radio group. Space selects a focused radio or toggles the acknowledgment.</li><li>Enter / Space activate Apply and Discard buttons. Mode selection alone never applies a policy.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>A fieldset and legend label the native radio group. Each preview has a unique group name so multiple dials remain independent.</li><li>Visible labels describe every permission and safeguard; selected modes and blocked states never rely on color alone.</li><li>Live feedback uses role="status" with polite announcements. Disabled Apply prevents unacknowledged or blocked Live activation.</li><li>Focus rings use a 2px #6389ea outline and 3px offset. Controls have visible labels and buttons are at least 44px high.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The mode rail and policy panel use two columns on desktop, collapsing to one below 860px. Guardrails stack at the same breakpoint. Below 560px, the header stacks and action buttons fill the width. Long worktree paths wrap.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep the fixture, AUTONOMY_DIAL_SCHEMA, and agent instructions aligned. Preserve all three mode IDs and the Dry run default.</li><li>Keep selection separate from application. Never emit apply from radio changes or acknowledgment alone.</li><li>Live does not bypass human approvals for destructive writes, permission changes, or risky publish actions.</li><li>Use deterministic Relay synthetic context. The apply event is a policy intent; backend authorization and execution belong to the host.</li></ul>
  </div>
</template>
