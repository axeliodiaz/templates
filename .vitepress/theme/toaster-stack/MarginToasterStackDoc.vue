<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginToasterStackDemo from './MarginToasterStackDemo.vue'
import definition from './toaster-stack.json'
import { TOASTER_STACK_SCHEMA } from '../margin-example-schemas.mjs'
const installSnippet = `import MarginToasterStack from './toaster-stack/MarginToasterStack.vue'
import definition from './toaster-stack/toaster-stack.json'
import './margin-toaster-stack.css'`
const usageSnippet = `<script setup>
import { ref } from 'vue'
import MarginToasterStack from './toaster-stack/MarginToasterStack.vue'
import definition from './toaster-stack/toaster-stack.json'

// Inject the application's Relay client; invoke only after an explicit action.
const props = defineProps({ relay: { type: Object, required: true } })
const toaster = ref(null)
const runSync = () => toaster.value.track('sync', () => props.relay.syncPullRequest())
<\/script>

<template>
  <button type="button" @click="runSync">Sync PR lifecycle</button>
  <MarginToasterStack ref="toaster" :definition="definition" />
</template>`
</script>

<template>
  <div class="mg-ts-doc">
    <p>Promise-aware notifications for Relay. Follow work from pending to success, recover from failure, and keep the next action within reach.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" :schema-fields="TOASTER_STACK_SCHEMA"
      json-path=".vitepress/theme/toaster-stack/toaster-stack.json"
      :code-snippet="usageSnippet"
      structure-id="mg-ts-structure" tabs-aria-label="Toaster stack">
      <MarginGuidePreview label="Relay · Promise-aware notifications">
        <MarginToasterStackDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <p>Report short-lived Relay actions such as PR Auto-Pilot sync, Sessions checks, and worktree cleanup. Keep a failed action visible with a retry path while the operator continues working.</p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>Use durable task pages for approvals, long-running task history, or decisions that must survive navigation. Toasts are feedback for an action, not a record of truth.</p>
    <h2 id="installation">Installation</h2>
    <p>Import MarginToasterStack.vue, toaster-stack.json, and margin-toaster-stack.css. Mount inside a Margin surface with design tokens; the stylesheet is scoped to html[data-tpl="margin"].</p>
    <PrlCopyBlock label="Installation" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Call track(id, operation) through a Vue template ref after mount. Supply a promise factory so Retry can invoke the same action again. The demo waits 1.2 seconds; toggle Simulate worktree lock off before retrying cleanup. Nothing is sent to GitHub or Relay.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>API</th><th>Contract</th></tr></thead><tbody>
      <tr><td><code>definition.stack.title / subtitle</code></td><td>Header copy, supplied by the JSON fixture.</td></tr>
      <tr><td><code>definition.stack.maxVisible</code></td><td>Positive integer capacity; initial entries must fit. Full stacks reject new entries without evicting feedback.</td></tr>
      <tr><td><code>definition.stack.actions[]</code></td><td>Unique id, label, context, pending, success, failure, and detail strings. IDs identify one action at a time.</td></tr>
      <tr><td><code>definition.stack.initial[]</code></td><td>Unique { id, status } snapshots referencing actions; use success or failure, never an orphan pending snapshot.</td></tr>
      <tr><td><code>track(id, operation)</code></td><td>Exposed async method. Returns { status, value? / error? }; status is success, failure, busy, full, or invalid. Rejections become failure results rather than escaping. Busy/full/invalid never invoke the factory.</td></tr>
      <tr><td><code>change</code></td><td>Emits { id, status, attempt } on pending and settlement. The first tracked run starts at attempt 1, or increments a seeded snapshot.</td></tr>
      <tr><td><code>retry</code></td><td>Emits { id, attempt } before replaying a failed action. The host must make its factory safe to repeat.</td></tr>
      <tr><td><code>dismiss</code></td><td>Emits { id, status, attempt } for each explicitly dismissed or cleared settled toast. Pending actions cannot be cleared.</td></tr>
    </tbody></table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab moves through the sandbox controls and toast actions in DOM order. Enter / Space activates buttons and the checkbox. Escape dismisses the focused settled toast; pending work stays visible. Dismiss and Retry return focus to Clear completed when their control disappears. There are no global shortcuts.</p>
    <h2 id="accessibility">Accessibility</h2>
    <p>A persistent role="status", aria-live="polite", aria-atomic="true" region announces state changes without moving focus on arrival. State labels and symbols supplement color. Dismiss buttons name their action. Clear completed stays focusable with aria-disabled when empty. The focus ring is 2px #6389ea with a 3px offset.</p>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below. Toasts stack with enter/exit transitions in the component CSS; preview entrances use the shared layer.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The sandbox uses two columns on desktop and collapses to one below 860px. Below 560px headers and controls stack; toast text wraps and buttons remain at least 44px tall. The stack stays in document flow without covering navigation.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Keep toaster-stack.json and TOASTER_STACK_SCHEMA aligned. Initial entries are snapshots and do not execute work. Only an attached promise factory enables Retry. Do not automatically retry destructive actions or render raw errors, credentials, or server HTML. Notifications persist until dismissed; no auto-dismiss timer exists. Definition is read once: remount with a Vue key to replace it. The host owns cancellation; unmount prevents late promise completion from emitting events.</p>
  </div>
</template>
