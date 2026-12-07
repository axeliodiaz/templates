<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginApprovalGatesDemo from './MarginApprovalGatesDemo.vue'
import definition from './approval-gates.json'
import { APPROVAL_GATES_SCHEMA } from '../margin-example-schemas.mjs'

const installation = `import MarginApprovalGates from './approval-gates/MarginApprovalGates.vue'
import definition from './approval-gates/approval-gates.json'
import './margin-approval-gates.css'

<MarginApprovalGates :definition="definition" />`
const usage = `<MarginApprovalGates
  :definition="definition"
  theme="margin"
  @decision="({ id, revision, decision, note }) => reviewDecision({ id, revision, decision, note })"
/>`
const api = [
  ['definition', 'Object; defaults to approval-gates.json. Replace the object to reset the inbox, selection, note, and confirmation. Nested mutations are not observed as resets.'],
  ['theme', 'String; defaults to margin. Sets data-theme. Styles require the Margin token scope: html[data-tpl="margin"].'],
  ['definition.meta', 'eyebrow, title, subtitle strings for the header.'],
  ['definition.requests[]', 'Unique id, revision, title, source, requestedBy, requestedAt, risk, target, action, consequence, summary, checks, evidence, status, note. All fields are required.'],
  ['checks / evidence', 'checks: { label: string, passed: boolean }[]. evidence: string[]. All checks must pass to approve; an empty checks array has no prerequisites.'],
  ['status', 'pending | approved | rejected | changes-requested. Only pending records can receive a decision.'],
  ['decision event', '{ id, revision, decision, note } emitted once per request. decision: approved | rejected | changes-requested. note is trimmed and required for the latter two.'],
]
</script>

<template>
  <div class="mg-ag-doc">
    <p>A human checkpoint for risky Relay actions. The decision inbox keeps the target, exact action,
      revision, prerequisites, and consequence together before an operator signs off.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" :schema-fields="APPROVAL_GATES_SCHEMA"
      json-path=".vitepress/theme/approval-gates/approval-gates.json"
      code-snippet='<MarginApprovalGates :definition="definition" @decision="handleDecision" />'
      structure-id="mg-ag-structure" tabs-aria-label="Approval gates">
      <MarginGuidePreview label="Relay · GitHub / Decisions · synthetic approval inbox">
        <MarginApprovalGatesDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <ul><li>Pause PR Auto-Pilot before merging a specific GitHub revision.</li>
      <li>Review a comment batch or a task completion write with its consequences visible.</li>
      <li>Let humans approve, reject, or ask for changes while retaining the decision context.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Informational notices that require no decision.</li><li>Actions whose exact scope or revision cannot be shown.</li>
      <li>Server authorization: the host must validate permission, freshness, and prerequisites before executing an action.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the approval-gates folder and scoped CSS into a Vue 3 app. Load Margin tokens and set
      <code>html[data-tpl="margin"]</code>. This example uses the existing Vue runtime without additional dependencies.</p>
    <PrlCopyBlock label="Install approval gates" :code="installation" />
    <h2 id="usage">Usage</h2>
    <p>Select a card, inspect its evidence, and confirm the exact action. Approval requires every check to pass
      and the checkbox to be selected. Reject and Ask for changes require a nonempty trimmed note.
      Each decision locks that request and updates the count. Filter by All, Pending, or Decided;
      Reset synthetic inbox restores the demo fixture.</p>
    <p>The component owns local decision state and does not mutate the definition. It emits intent only;
      the preview makes no network calls. A production host must persist an audit trail, revalidate the
      revision and operator permissions, prevent duplicate execution, and show execution success or failure separately.</p>
    <PrlCopyBlock label="Handle a decision" :code="usage" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>API</th><th>Contract</th></tr></thead>
      <tbody><tr v-for="[field, description] in api" :key="field"><td><code>{{ field }}</code></td><td>{{ description }}</td></tr></tbody></table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab follows filters, cards, evidence, note, confirmation, and actions in DOM order.</li>
      <li>Enter / Space activates focused buttons and the evidence summary; Space toggles the checkbox.</li>
      <li>Escape within the decision form clears confirmation. It never submits a decision.</li>
      <li>After a decision, focus moves to the selected brief, or the inbox surface when the filter becomes empty. There are no global shortcuts.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>Native buttons use aria-pressed for filters and selection; filters are a button group.</li>
      <li>Visible labels identify the textarea and checkbox. Disabled buttons have adjacent prerequisite guidance.</li>
      <li>Passed, Blocked, and decision status text communicate state without relying on color.</li>
      <li>A polite, atomic live region announces decisions. No dialog traps focus.</li>
      <li>Focus rings use a 2px <code>#6389ea</code> outline with a 3px offset.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The inbox and brief use two columns on desktop and one below 860px. Below 560px the header and
      scope stack and action buttons fill the width. Long targets and revisions wrap within their panel.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep APPROVAL_GATES_SCHEMA, the JSON fixture, and agent instructions synchronized with the API.</li>
      <li>Use unique request ids and immutable revisions. Changed scope needs a new request and fresh approval.</li>
      <li>Keep all external execution in the host. A recorded approval does not imply successful execution.</li>
      <li>Preserve explicit consequences, prerequisite gates, required reasons, locked decisions, and the synthetic preview notice.</li></ul>
  </div>
</template>
