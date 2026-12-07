<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginToolCallCardsDemo from './MarginToolCallCardsDemo.vue'
import definition from './tool-call-cards.json'
import { TOOL_CALL_CARDS_SCHEMA } from '../margin-example-schemas.mjs'
const installSnippet = `import MarginToolCallCards from './tool-call-cards/MarginToolCallCards.vue'
import definition from './tool-call-cards/tool-call-cards.json'
import './margin-tool-call-cards.css'`
const usageSnippet = `<MarginToolCallCards :definition="definition" @retry="handleRetry" />
// handleRetry({ callId, groupId }): ask the session host to retry;
// update definition with a new snapshot when the host responds.`
</script>

<template>
  <div class="mg-tcc-doc">
    <p>Grouped tool call cards for thinking loaders, with per-call status, latency, and source context.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/tool-call-cards/tool-call-cards.json"
      :schema-fields="TOOL_CALL_CARDS_SCHEMA" :code-snippet="usageSnippet"
      structure-id="mg-tcc-structure" tabs-aria-label="Tool call cards">
      <MarginGuidePreview label="Relay · Sessions · grouped tool activity">
        <MarginToolCallCardsDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <p>Group related tool calls inside a Relay agent turn. Keep outcomes, latency, and source context visible while Maestro is thinking.</p>

    <h2 id="when-not-to-use">When not to use</h2>
    <p>Use a trace viewer for raw logs or full execution trees. Keep approvals and human input in their own workflow surfaces.</p>

    <h2 id="installation">Installation</h2>
    <p>Import the component, JSON fixture, and margin-tool-call-cards.css. Mount under html[data-tpl="margin"] with Margin surface, ink, muted, line, soft, and bg tokens.</p>
    <PrlCopyBlock label="Installation" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Pass a definition snapshot from the session host. The preview uses manual Advance demo and Reset demo controls; Retry call queues a failed synthetic call. No network requests or timers execute tools. Timings are fixture samples, not a live clock.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <p>definition: Object, defaults to tool-call-cards.json. Top-level fields: type, meta, session, groups, footerNote. Each group has id, title, calls. Each call has a globally unique id, name, description, status (queued, running, success, failed), latencyMs (nonnegative milliseconds or null), source (provider, context), input, and output. The retry event emits { callId, groupId }; the host owns status updates. Local filters and display toggles never mutate definition. Replace the snapshot to update a turn; group and call IDs must remain stable.</p>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab move through filters, display toggles, disclosure summaries, and retry actions. Enter / Space activate buttons and expand or collapse native details/summary disclosures. There are no global shortcuts or focus traps.</p>

    <h2 id="accessibility">Accessibility</h2>
    <p>Native buttons expose aria-pressed for filters and display toggles. Native details/summary exposes expanded state without duplicate ARIA. A polite, atomic status announces completion counts; the progress element has a visible summary and an accessible label. Every status has text as well as a visual border. Retry has a call-specific accessible label. Preserve the 2px #6389ea focus outline and 3px offset. Collapsed results stay out of keyboard order.</p>

    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Below 860px, timings wrap below call names. Below 560px, the header stacks, the progress bar fills its row, and group padding shrinks. Tool inputs, worktree paths, and source context wrap without horizontal scrolling.</p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Preserve the /margin/tool-call-cards route and the dedicated TOOL_CALL_CARDS_SCHEMA. Keep all six calls across ClickUp task sync, GitHub context, and Render follow-up aligned with the JSON fixture. Use synthetic Relay, Hoy, Maestro, Sessions, PR Auto-Pilot, General Tasks, and worktree context. Never execute tools from the preview. Do not sum parallel call timings into turn latency. Render untrusted input and output as text, never HTML. Retries are host requests; do not claim success before a host update.</p>
  </div>
</template>
