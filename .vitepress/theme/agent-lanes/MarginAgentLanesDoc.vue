<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginAgentLanesDemo from './MarginAgentLanesDemo.vue'
import definition from './agent-lanes.json'
import { AGENT_LANES_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginAgentLanes from './agent-lanes/MarginAgentLanes.vue'
import definition from './agent-lanes/agent-lanes.json'
import './margin-agent-lanes.css'

<MarginAgentLanes :definition="definition" />`
const usageSnippet = `<MarginAgentLanes
  :definition="missionSnapshot"
  @select="({ laneId, phaseId }) => inspectPhase(laneId, phaseId)"
  @unblock="({ missionId, laneId, phaseId, dependsOn }) => requestUnblock({ missionId, laneId, phaseId, dependsOn })"
/>`
const apiRows = [
  ['definition', 'Object prop; defaults to agent-lanes.json. Replace with a confirmed mission snapshot to reset the view.'],
  ['definition.mission', 'id, title, subtitle, worktree, slots, ticks, defaultSelectedId. Slots is a positive integer; ticks are ordered ruler labels.'],
  ['definition.lanes', 'Ordered rows: unique id, name, role, phases. Empty arrays render an empty state.'],
  ['phases[]', 'Unique id, title, status, start, end, time, detail; optional dependsOn and blocker. Status: completed | running | blocked | queued. Integer window: 0 ≤ start < end ≤ mission.slots.'],
  ['dependsOn', 'Optional phase id across any lane. Used for ownership handoffs; it does not imply a scheduling dependency on the drawn window.'],
  ['select', 'Emits { laneId, phaseId } on phase activation. Filter fallback and reset do not emit.'],
  ['unblock', 'Emits { missionId, laneId, phaseId, dependsOn } only for a blocked phase. Repeated requests are possible; host handles deduplication and permissions.'],
]
</script>

<template>
  <div class="mg-al-doc">
    <p>Lane-based mission timelines that show which agent owns each phase and where work is blocked. This synthetic Relay mission follows Planner, Reviewer, Resolver, and Human through PR Auto-Pilot.</p>

    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/agent-lanes/agent-lanes.json"
      :schema-fields="AGENT_LANES_SCHEMA" :code-snippet="usageSnippet"
      structure-id="mg-al-structure" tabs-aria-label="Agent lanes">
      <MarginGuidePreview label="Relay · Mission ownership and blocked handoffs">
        <MarginAgentLanesDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Explain multi-agent work ownership over time, including parallel review and implementation.</li>
      <li>Show where a handoff, wait, or block happened without opening mission logs.</li>
      <li>Inspect the owner responsible for unblocking the next phase.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>For single-step actions or a queue with no meaningful time windows.</li>
      <li>For exact resource profiling; use Agent flame graph for nested spans and cost metrics.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the component, fixture, and CSS into the same theme directory. Mount inside a Margin token scope with <code>html[data-tpl='margin']</code>; the documentation preview supplies light and dark tokens.</p>
    <PrlCopyBlock label="Install Agent lanes" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Filter by All lanes, Running, or Blocked. A matching lane retains all its phases for context. Activate a phase to inspect its owner, window, and handoff. Request unblock emits intent; the host confirms permission and supplies a new snapshot. Reset view restores All lanes and the default selection without mutating the fixture.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead><tr><th>API</th><th>Contract</th></tr></thead>
      <tbody><tr v-for="[field, role] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ role }}</td></tr></tbody>
    </table>
    <p>Validate snapshots before mounting: ids must be unique, dependencies must reference existing phases without cycles, and defaultSelectedId must identify a phase when any exist. The ruler spans the full mission window; each phase also carries a readable time label.</p>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: move through filters, reset, phase buttons, and the available unblock action in DOM order.</li>
      <li><kbd>Enter</kbd> / <kbd>Space</kbd>: activate the focused button.</li>
      <li><kbd>ArrowLeft</kbd> / <kbd>ArrowRight</kbd>: wrap focus between phases in the current lane; <kbd>Home</kbd> / <kbd>End</kbd> focus its first / last phase. Selection changes on activation.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Native buttons expose selection with <code>aria-pressed</code>. Every phase label includes owner, title, status, and time; status text and dashed queued borders supplement color.</li>
      <li>Lane groups and the detail region have accessible labels. A polite, atomic status region announces activation, reset, and unblock requests without moving focus.</li>
      <li>Focus rings use a 2px <code>#6389ea</code> outline with a 3px offset.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The desktop timeline shares space with a detail rail. Below 860px, details move below the timeline. Below 560px, each lane becomes a vertical list of full-width phase buttons with visible time labels. Controls wrap and targets grow to 44px; no horizontal scrolling is required.</p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Preserve the canonical <code>/margin/agent-lanes</code> route and the bespoke component. Keep fixture, schema, and agent instructions synchronized.</li>
      <li>Use realistic synthetic Relay state and explicit owner-to-owner dependencies. Never infer a successful unblock or perform a push from a preview request.</li>
      <li>Derive summary counts from all phases, even while filtered. Handle empty lanes and snapshots without a selected phase.</li>
    </ul>
  </div>
</template>
