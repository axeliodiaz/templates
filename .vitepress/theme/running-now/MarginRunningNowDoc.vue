<script setup>
import MarginRunningNowDemo from './MarginRunningNowDemo.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
const install = `import MarginRunningNow from './running-now/MarginRunningNow.vue'
import definition from './running-now/running-now.json'
import './margin-running-now.css'`
const usage = `<MarginRunningNow :definition="definition" @open-queue="openQueue" @status-change="onStatusChange" />`
</script>

<template>
  <div class="mg-rn-doc">
    <p>A compact running-now header pill for whatever Relay is actively doing in the background.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginRunningNowDemo />
    <h2 id="when-to-use">When to use</h2>
    <p>Expose the single most important active job in a compact header. Keep background work visible without opening a full queue view.</p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>Do not summarize many unrelated jobs in one pill or use it as the only place to manage failures. Keep blocked reasons available in the detailed run view.</p>
    <h2 id="installation">Installation</h2>
    <p>Import MarginRunningNow.vue, running-now.json, and margin-running-now.css from .vitepress/theme. Mount inside a Margin token scope (data-tpl=&quot;margin&quot;).</p>
    <PrlCopyBlock label="Installation" :code="install" />
    <h2 id="usage">Usage</h2>
    <p>Open the pill to inspect progress, pause or resume the worker, and complete the next step. The demo state selector exposes running, paused, blocked, completed, and idle states. All actions are local synthetic interactions; connect emitted events to your app.</p>
    <PrlCopyBlock label="Usage" :code="usage" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead><tr><th>API</th><th>Contract</th></tr></thead>
      <tbody>
        <tr><td><code>definition</code></td><td>Object; defaults to running-now.json. Replacement or deep updates reset local status and progress.</td></tr>
        <tr><td><code>run.id / title</code></td><td>Stable event identifier and one highlighted job title.</td></tr>
        <tr><td><code>run.repository / branch / worker / elapsed</code></td><td>Display strings. Elapsed time is fixed synthetic copy.</td></tr>
        <tr><td><code>run.status</code></td><td>running | paused | blocked | completed | idle.</td></tr>
        <tr><td><code>run.steps / completedSteps</code></td><td>Ordered string array and an integer from zero through steps.length. Pausing preserves progress; the final step completes the run.</td></tr>
        <tr><td><code>run.blockedReason</code></td><td>Visible explanation in blocked state; no resume action is offered.</td></tr>
        <tr><td><code>activeJobs</code></td><td>Queue context metadata, not a live counter.</td></tr>
        <tr><td><code>status-change</code></td><td>Emits { runId, status } for local pause, resume, or completion.</td></tr>
        <tr><td><code>open-queue</code></td><td>Emits { runId }; runId is null in idle state. Connect to app navigation.</td></tr>
      </tbody>
    </table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab moves through the pill and visible controls. Enter / Space activates native buttons. Escape inside the component closes details and restores focus to the pill. Finishing the last step also returns focus to the pill. The state selector uses native select keyboard behavior. No global shortcuts are installed.</p>
    <h2 id="accessibility">Accessibility</h2>
    <p>The disclosure exposes aria-expanded and a unique aria-controls target per instance. Hidden details leave the tab order. The inline region is nonmodal and does not trap focus. A polite status message announces local actions; visible text distinguishes every state without relying on color. Native progress has an accessible label; the current step uses aria-current. Focus uses a 2px #6389ea outline with a 3px offset.</p>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The pill truncates its summary on desktop while the expanded details preserve the full title. Below 560px the header stacks, controls wrap, and elapsed copy is hidden in the pill but remains in details. Long branch names wrap; the panel stays inline without horizontal scrolling.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Preserve the canonical /margin/running-now route and realistic Relay vocabulary: Maestro, PR Auto-Pilot, worktrees, and queue. Keep the component, fixture, schema, and these instructions aligned. Do not add network calls or imply a real worker was paused. Use a new definition object for a new run and keep the pill focused on one highlighted job.</p>
  </div>
</template>
