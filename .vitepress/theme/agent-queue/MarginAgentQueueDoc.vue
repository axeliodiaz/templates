<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginAgentQueueDemo from './MarginAgentQueueDemo.vue'
import definition from './agent-queue.json'
import { AGENT_QUEUE_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginAgentQueue from './agent-queue/MarginAgentQueue.vue'
import definition from './agent-queue/agent-queue.json'
import './margin-agent-queue.css'

<MarginAgentQueue :definition="definition" />`
const usageSnippet = `<MarginAgentQueue
  :definition="definition"
  theme="margin"
  @change="({ action, jobId, jobs, concurrency, paused }) => recordPreview({ action, jobId, jobs, concurrency, paused })"
/>`
const api = [
  ['definition', 'Object; defaults to agent-queue.json. Replacing or changing it resets local simulation state.'],
  ['theme', 'String; default margin. A data attribute for host styling; the host must load Margin tokens.'],
  ['queue', 'title, subtitle, concurrency, maxConcurrency, paused, jobs. Concurrency is an integer from 1 to maxConcurrency.'],
  ['jobs[]', 'Unique id, title, project, reference, kind (review/resolve), status (queued/running/blocked/completed), slot, optional reason. Array order defines ready FIFO order.'],
  ['slot', 'Running jobs have unique integer slots from 1 to concurrency. All other jobs use null.'],
  ['change', 'Emits { action, jobId, jobs, concurrency, paused } after a control mutation. action: dispatch, complete, retry, pause, concurrency, reset. jobId is null for queue-wide actions. jobs is a detached snapshot.'],
]
</script>

<template>
  <div class="mg-aq-doc">
    <p>A queue surface for Maestro FIFO work plus visible Auto-Worker slots and concurrency. Inspect synthetic Relay work, release a worker, and see exactly which job can start next.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" :schema-fields="AGENT_QUEUE_SCHEMA"
      json-path=".vitepress/theme/agent-queue/agent-queue.json"
      code-snippet='<MarginAgentQueue :definition="definition" @change="handleChange" />'
      structure-id="mg-aq-structure" tabs-aria-label="Agent queue">
      <MarginGuidePreview label="Relay · Maestro FIFO and Auto-Worker capacity">
        <MarginAgentQueueDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <ul><li>Show which Maestro jobs are ready, running, or blocked.</li><li>Explain slot pressure and concurrency alongside work from PR Auto-Pilot, ClickUp, General Tasks, and Sessions.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Use a separate audit surface for durable history and logs.</li><li>Use a scheduler when priority, dependencies, or lane-specific quotas must override FIFO.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON, and CSS together. Load Margin theme tokens on the host under <code>html[data-tpl='margin']</code>; the CSS is scoped to <code>.mg-aq</code>.</p>
    <PrlCopyBlock label="Install agent queue" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Dispatch next claims one oldest queued job into the first free slot. Pause stops new claims while running jobs can complete. Retry returns blocked work to the FIFO tail. Lower capacity only after higher numbered slots are free. Reset preview restores the fixture.</p>
    <PrlCopyBlock label="Queue change snapshot" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table><thead><tr><th>Field</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, contract] in api" :key="field"><td><code>{{ field }}</code></td><td>{{ contract }}</td></tr></tbody></table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves through toolbar, status filters, retry controls, and worker actions in DOM order.</li><li>Enter / Space activates native buttons. Arrow keys change the native Concurrency select; unavailable reductions are disabled.</li><li>Filters are toggle buttons in a group, without custom tablist shortcuts or global key handlers.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>Counts use a definition list; ready work uses an ordered list. Every worker and job includes visible status text.</li><li>The pause and filter buttons expose aria-pressed. Job action names include the job title.</li><li>A polite, atomic status region announces mutations. Focus stays on persistent controls. Completion moves focus to Pause/Resume; retry returns focus to the active status filter.</li><li>Use the Margin focus ring: 2px #6389ea outline with 3px offset. Disabled dispatch communicates pause, full capacity, or no queued work.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Backlog and worker panels sit side by side, collapsing to one column below 860px. Below 560px counts use two columns and toolbar controls fill the width. Long references wrap without horizontal scrolling.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Preserve FIFO among ready jobs; blocked items do not consume capacity. Retry appends at the tail.</li><li>Keep IDs unique and slot assignments valid. Counts must derive from current jobs rather than static metrics.</li><li>This is a deterministic local simulation. A change event is a snapshot, not permission to call a worker API. Production integration requires an authoritative scheduler and error handling.</li><li>Never mutate the input fixture or hide occupied slots. Pausing does not cancel running work.</li></ul>
  </div>
</template>
