<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginFlowBuilderDemo from './MarginFlowBuilderDemo.vue'
import definition from './flow-builder.json'
import { FLOW_BUILDER_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginFlowBuilder from './flow-builder/MarginFlowBuilder.vue'
import definition from './flow-builder/flow-builder.json'
import './margin-flow-builder.css'

<MarginFlowBuilder :definition="definition" />`
const usageSnippet = `<MarginFlowBuilder
  :definition="definition"
  @save="({ flow }) => reviewDraft(flow)"
  @simulate="({ flow, scenarioId, outcomes, summary }) => showDryRun(outcomes, summary)"
/>`
</script>

<template>
  <div>
    <p>A visual flow-builder for PR Auto-Pilot rules with clear trigger, condition, and action blocks. Inspect a rule, edit its properties, and test the exact execution path with synthetic Relay events.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/flow-builder/flow-builder.json" :schema-fields="FLOW_BUILDER_SCHEMA" code-snippet='<MarginFlowBuilder :definition="definition" @save="handleSave" />' structure-id="mg-fb-structure" tabs-aria-label="Flow builder">
      <MarginGuidePreview label="Relay · PR Auto-Pilot rule editor"><MarginFlowBuilderDemo /></MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <p>Author or inspect automation flows visually. Show a guarded PR merge sync with an explicit no-match exit and inspect dependencies before enabling automation.</p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>Use a toggle for tiny settings. Use a full graph editor for arbitrary branching, loops, or multiple actions; this component has a fixed three-block topology. Never hide advanced validation errors.</p>
    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON fixture, and scoped CSS into a Vue 3 project. Mount inside the Margin token surface with <code>html[data-tpl='margin']</code>.</p>
    <PrlCopyBlock label="Install flow builder" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Select a block in Inspect, switch to Edit to change its label or operation, then test a scenario. Save draft emits a snapshot for host review. The host owns persistence, authorization, and enabling the rule. Reset restores the supplied definition. Replacing the definition prop reloads the draft; it must be treated as immutable.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead><tr><th>API</th><th>Contract</th></tr></thead>
      <tbody>
        <tr><td><code>definition</code></td><td>Object; defaults to flow-builder.json. Contains type, meta, flow, options, scenarios. Supply a complete contract.</td></tr>
        <tr><td><code>flow</code></td><td>id, name, repo, blocks. Exactly three ordered records with id equal to kind: trigger, condition, action. Each has label and value.</td></tr>
        <tr><td><code>options</code></td><td>Catalogs keyed by kind with value, label, detail. Supported values: pr-merged / pr-opened; task-linked / checks-passed; complete-and-notify / notify. Labels are independently editable.</td></tr>
        <tr><td><code>scenarios</code></td><td>Records with id, label, pr, event, taskLinked, checksPassed. Empty arrays disable testing.</td></tr>
        <tr><td><code>theme</code></td><td>String, default margin; exposed as data-theme. Tokens and the outer Margin scope supply appearance.</td></tr>
        <tr><td><code>save</code></td><td>{ flow }: isolated draft snapshot. Disabled in Inspect or when rule/block labels are blank or operations unsupported. No persistence acknowledgment is implied.</td></tr>
        <tr><td><code>simulate</code></td><td>{ flow, scenarioId, outcomes, summary }; outcomes contain block id and status. Failed triggers skip downstream blocks; failed conditions block actions. Completing a task also requires a linked task.</td></tr>
      </tbody>
    </table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves through mode buttons, blocks, property fields, and test controls in DOM order.</li><li>Enter / Space activates buttons; native select arrow keys choose operations and scenarios.</li><li>Cmd/Ctrl+Enter tests the current rule only while focus is within this builder. Invalid rules remain blocked.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <p>Visible labels name every field. Block and mode buttons expose aria-pressed. Ordered blocks convey execution order; text identifies Matched, Blocked, Skipped, and Would run states. Validation uses role=alert and feedback uses a polite live status. Focus uses a 2px #6389ea outline with a 3px offset. Inspect keeps labels readable and disables operation selects.</p>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The canvas and property inspector sit side by side on desktop. Below 860px they stack in execution order. Below 560px the header and test controls stack, with flexible fields and wrapped copy to avoid horizontal scrolling.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Keep the ordered topology and fixture schema aligned. Synthetic GitHub and ClickUp events must never call external services. Preserve deterministic evaluation and the no-match exit. Do not mutate the supplied definition or infer successful persistence from save. Edits and scenario changes clear prior outcomes. Keep credentials and live task identifiers out of fixtures.</p>
  </div>
</template>
