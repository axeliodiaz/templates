<script setup>
import MarginAgentCheckpointsDemo from './MarginAgentCheckpointsDemo.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import IntelligentUiNotesBlock from '../intelligent-ui-notes/IntelligentUiNotesBlock.vue'
import { agentCheckpointsIntelligentUiSpec } from '../intelligent-ui-notes/agent-checkpoints.mjs'

const intelligentUiSpec = agentCheckpointsIntelligentUiSpec('margin')
const installSnippet = `import MarginAgentCheckpoints from './agent-checkpoints/MarginAgentCheckpoints.vue'
import definition from './agent-checkpoints/agent-checkpoints.json'
import './margin-agent-checkpoints.css'
// Mount inside a Margin token surface (html[data-tpl="margin"]).`
const usageSnippet = `<MarginAgentCheckpoints
  :definition="definition"
  @resume="handleResume"
  @retry="handleRetry"
  @handoff="handleHandoff"
/>`
const api = [
  ['definition', 'Object prop; defaults to the bundled agent-checkpoints.json. Replacing it resets selection and local action state.'],
  ['type', 'Discriminator: agent-checkpoints.'],
  ['run', 'id, title, task, agent, worktree: synthetic Relay session metadata.'],
  ['checkpoints[]', 'Unique id, title, summary, state, savedAt (ISO timestamp), timeLabel (with timezone), owner, ref, context (string array), nextStep, gate.'],
  ['state', 'Initial states: resume-safe, needs-verification, handoff-required. Local action states: running, handed-over.'],
  ['resume / retry / handoff', 'Events emit { runId, checkpointId, checkpoint }, with a detached snapshot of the selected checkpoint before its local transition.'],
]
</script>

<template>
  <div>
    
    <h2 id="preview-code">Preview / Code</h2>
    <MarginAgentCheckpointsDemo />
    <h2 id="when-to-use">When to use</h2>
    <ul><li>Recover a Relay session after an interruption without losing worktree context.</li><li>Separate a safe resume point, unverified patch, and human handoff.</li><li>Give the next operator explicit context, snapshot reference, and pending work.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Trivial operations that do not need recovery history.</li><li>Automatic rollback or approval workflows that need server enforcement.</li><li>Live execution monitoring: these are saved recovery points, not current progress.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON fixture, and stylesheet together. Load Margin design tokens on the host surface.</p>
    <PrlCopyBlock label="Install agent checkpoints" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Select a card to inspect its snapshot. Resume task is available only for resume-safe; Retry verification only for needs-verification; Prepare handoff only for handoff-required. One action locks all recovery controls until Reset preview. Reset restores the definition without emitting an event.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <p>Actions simulate a queue or prepared handoff locally. The host must validate snapshot freshness, permissions, and verification before executing the emitted request. No tools run, tests pass, messages send, or approvals change in this preview.</p>
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>Field</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, description] in api" :key="field"><td><code>{{ field }}</code></td><td>{{ description }}</td></tr></tbody></table>
    <p>An empty checkpoints array renders an empty state with no recovery actions. Definitions are never mutated; events contain detached snapshots. Initial records must use one of the three initial states.</p>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves through checkpoint selection, enabled recovery actions, and reset in DOM order.</li><li>Enter / Space activates the focused native button. Selection keeps focus on the card.</li><li>No global shortcuts or custom arrow-key behavior. Disabled actions are skipped by native keyboard navigation.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>The ordered list conveys checkpoint order; selection uses aria-pressed on native buttons.</li><li>Visible text labels identify every state and safety gate without relying on color.</li><li>A persistent role="status" region with aria-live="polite" announces local action results.</li><li>Focus uses a 2px #6389ea outline and 3px offset. Reset stays reachable after actions.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The checkpoint rail and recovery inspector use two columns, collapsing below 860px. Below 560px, headers and metadata stack and recovery actions span the available width. Worktree paths wrap without horizontal scrolling.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <IntelligentUiNotesBlock :spec="intelligentUiSpec" />
    <ul><li>Keep the definition, AGENT_CHECKPOINTS_SCHEMA, agent instructions, and UI aligned.</li><li>Preserve Relay vocabulary and synthetic session metadata. Never embed credentials or private worktree contents in a fixture.</li><li>Do not treat a retry event as a passing verification result or a prepared handoff as publish authorization.</li><li>Persist snapshots and enforce recovery gates in the host; this component only emits intent.</li></ul>
  </div>
</template>
