<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginMessageActionsDemo from './MarginMessageActionsDemo.vue'
import definition from './message-actions.json'
import { MESSAGE_ACTIONS_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginMessageActions from './message-actions/MarginMessageActions.vue'
import definition from './message-actions/message-actions.json'
import './margin-message-actions.css'`
const usageSnippet = `<MarginMessageActions
  :definition="definition"
  @insert="({ text }) => composer = text"
  @copy="({ messageId, target, text }) => recordCopy(messageId, target)"
  @feedback="({ messageId, value }) => saveFeedback(messageId, value)"
/>`
</script>

<template>
  <div>
    <p>Message-level actions for Relay Sessions: copy an assistant response, inspect the full code block, give feedback, and prepare a follow-up in the composer.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/message-actions/message-actions.json" :schema-fields="MESSAGE_ACTIONS_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-ma-structure" tabs-aria-label="Message actions example">
      <MarginGuidePreview label="Relay · Sessions / Chat · synthetic response">
        <MarginMessageActionsDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul><li>Expose next-step actions on useful assistant messages in Sessions or Chat.</li><li>Let operators copy complete snippets and review long output before preparing another agent request.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Avoid high-noise action bars on every short message.</li><li>Use a separate reviewed workflow for executing code, destructive changes, or sending a message.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON fixture, and stylesheet together. Mount inside the Margin token scope (html[data-tpl='margin']) with surface, bg, ink, muted, line, and soft tokens.</p>
    <PrlCopyBlock label="Install message actions" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Listen for insert to fill a composer. The demo only changes its local draft. No command runs and no request is sent. Clipboard access requires browser permission and a secure context.</p>
    <PrlCopyBlock label="Use message actions" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <ul>
      <li><code>definition</code>: object prop, defaults to the bundled JSON. Fields are listed in Structure. Replace the object to reset expansion, feedback, and copied state.</li>
      <li><code>message.status</code>: complete enables actions; streaming disables copy, feedback, and insertion. Expansion remains available.</li>
      <li><code>message.code.previewLines</code>: positive integer limiting the collapsed preview. Copy always includes the full text.</li>
      <li><code>copy</code>: emitted after clipboard success with { messageId, target: 'message' | 'code', text }. Message text includes the body and a fenced code block. Failures show live manual-copy guidance.</li>
      <li><code>feedback</code>: { messageId, value: 'helpful' | 'unhelpful' | null }. Selecting the active choice again clears it; choices are mutually exclusive.</li>
      <li><code>insert</code>: { messageId, text }, using message.followUp. The host owns composer updates and persistence.</li>
    </ul>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves through copy, the scrollable code region, expansion, feedback, and insert in DOM order.</li><li>Enter / Space activates focused buttons. Arrow keys scroll the focused code region.</li><li>No global shortcuts intercept the chat composer.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>Actions have visible labels and remain visible on touch, hover, and keyboard focus.</li><li>Expansion exposes aria-expanded and aria-controls with a unique per-instance code ID. Feedback exposes aria-pressed.</li><li>A polite live status announces copy success or failure, feedback, and insertion. The message exposes aria-busy while streaming.</li><li>Focus uses a 2px #6389ea outline and 3px offset. The code region is keyboard scrollable.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>A single message column fits the session pane. Headers wrap, and actions stack below 560px. Long code scrolls inside its focusable region; filenames and prose wrap without widening the page. Light and dark previews inherit Margin tokens.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep JSON, schema, API documentation, and agent instructions synchronized. Render code as escaped text, never executable HTML.</li><li>Keep synthetic Relay data explicit. Preserve message IDs in event payloads and copy the original full code byte-for-byte.</li><li>Do not execute snippets or send follow-ups from this component. Insert only prepares a draft; the host decides subsequent actions.</li></ul>
  </div>
</template>
