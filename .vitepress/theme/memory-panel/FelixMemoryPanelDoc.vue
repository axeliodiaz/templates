<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import FelixMemoryPanelDemo from './FelixMemoryPanelDemo.vue'
import definition from './memory-panel.json'
import { MEMORY_PANEL_SCHEMA } from '../margin-example-schemas.mjs'
const installSnippet = `import FelixMemoryPanel from './memory-panel/FelixMemoryPanel.vue'
import definition from './memory-panel/memory-panel.json'
import './felix-memory-panel.css'`
const usageSnippet = `<FelixMemoryPanel :definition="definition"
  @change="({ action, id, items }) => saveMemory({ action, id, items })"
  @refresh="({ id, source }) => requestEvidence({ id, source })" />`
</script>

<template>
  <div class="mg-mem-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <p>
      Inspect durable facts and transient hints before Relay carries them into
      another session. The synthetic preview has no storage or network side
      effects.
    </p>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/memory-panel/memory-panel.json"
      :schema-fields="MEMORY_PANEL_SCHEMA"
      :code-snippet="usageSnippet"
      structure-id="mg-mem-structure"
      tabs-aria-label="Memory panel example"
    >
      <FelixGuidePreview label="Relay · memory carried between sessions">
        <FelixMemoryPanelDemo />
      </FelixGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <p>
      Expose remembered context with its source, capture time, and retention.
      Let operators review, pin, edit, or forget context before a Maestro
      follow-up.
    </p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>
      Do not use this panel as a secret store, a complete activity log, or an
      authorization mechanism. Keep durable facts separate from transient hints;
      pinning changes visibility, not retention.
    </p>
    <h2 id="installation">Installation</h2>
    <p>
      Import FelixMemoryPanel.vue, memory-panel.json, and
      felix-memory-panel.css. Mount inside a Margin surface with
      html[data-tpl=&quot;margin&quot;] and the Margin surface, ink, muted,
      line, and soft tokens.
    </p>
    <PrlCopyBlock label="Install memory panel" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>
      Select a memory to inspect its provenance. Search title, value, or source;
      filter by group or Pinned. Save context trims nonempty edits and marks
      them reviewed. Forget removes locally, and Undo forget restores only the
      most recent removal. Replacing or deeply changing definition resets local
      edits and undo state.
    </p>
    <PrlCopyBlock label="Memory panel usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr>
          <th>API</th>
          <th>Contract</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>definition</code></td>
          <td>
            Object; defaults to memory-panel.json. Discriminator
            <code>type: memory-panel</code>. Props are never mutated.
          </td>
        </tr>
        <tr>
          <td><code>definition.memory</code></td>
          <td>
            Required title, subtitle, workspace, and items array. An empty items
            array is supported.
          </td>
        </tr>
        <tr>
          <td><code>items[]</code></td>
          <td>
            Unique id; group (Durable facts or Transient hints); title, value,
            source, capturedAt, retention, reason strings; pinned and reviewed
            Booleans. All fields are required.
          </td>
        </tr>
        <tr>
          <td><code>change</code></td>
          <td>
            Emits { action, id, items }. Action is edit, pin, forget, or undo.
            Items is a detached snapshot for host persistence.
          </td>
        </tr>
        <tr>
          <td><code>refresh</code></td>
          <td>
            Emits { id, source }. The parent fetches evidence and supplies a new
            definition; the preview makes no request.
          </td>
        </tr>
      </tbody>
    </table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>
      Tab / Shift+Tab moves through search, group buttons, memory cards, editor,
      and actions. Enter / Space activates native buttons. Escape inside the
      editor restores the selected value. Save context is disabled for empty or
      unchanged values. Changing selection discards an unsaved draft. Forget
      returns focus to search so removal cannot strand keyboard focus.
    </p>
    <h2 id="accessibility">Accessibility</h2>
    <p>
      Search and editor have visible labels. Native buttons expose selection
      with aria-pressed; filters use a labeled group. The polite, atomic
      role=&quot;status&quot; announces changes. Selection, pinning, and review
      have text labels. Preserve the 2px #0f8c8b focus ring with a 3px offset.
    </p>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>
      The desktop list and detail use two columns. Below 860px they stack in
      reading order. Below 560px the summary and header stack, action buttons
      expand, and filters wrap. Long source and context strings wrap within the
      panel.
    </p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>
      Keep the fixture and MEMORY_PANEL_SCHEMA aligned with the component API.
      Preserve explicit retention and source evidence. Never infer that pinned
      context is permanent or that a refresh event means evidence was fetched.
      The host owns persistence, loading, error handling, and source
      authorization. Use only synthetic Relay data in this example.
    </p>
  </div>
</template>
