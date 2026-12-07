<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginThinkingStateDemo from './MarginThinkingStateDemo.vue'
import definition from './thinking-state.json'
import { THINKING_STATE_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginThinkingState from './thinking-state/MarginThinkingState.vue'
import definition from './thinking-state/thinking-state.json'
import './margin-thinking-state.css'

<MarginThinkingState :definition="definition" />`
const usageSnippet = `<MarginThinkingState :definition="definition" @change="handleCheckpoint" />
<!-- handleCheckpoint receives { action, runId, stepId, state, progress } -->`
const apiRows = [
  ['definition', 'Object prop; defaults to thinking-state.json. Replacing or mutating it resets the session without a change event.'],
  ['run', 'id, eyebrow, title, context, initialStep (zero-based), steps. Initial index is clamped.'],
  ['run.steps[]', 'Unique id, title, elapsed (snapshot label), progress and confidence (0–100), risk (Low or Review required), summary, hypotheses. Last step is terminal.'],
  ['hypotheses[]', 'Unique id, title, status (Checking, Supported, Ruled out, Needs review), evidence. Only operator-facing summaries.'],
  ['change', 'Emits { action, runId, stepId, state, progress } on advance, pause, resume, reset. No event on prop replacement or view selection.'],
  ['state', 'Investigating, Paused, Complete, or Empty. Advance is disabled while paused or complete; an empty steps array disables pause and advance.'],
]
</script>

<template>
  <div class="mg-ts-doc">
    <p>Follow a long-running Relay session through concrete checkpoints, visible hypotheses, and an explicit action boundary. All data is synthetic; controls move between recorded snapshots.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/thinking-state/thinking-state.json" :schema-fields="THINKING_STATE_SCHEMA" code-snippet='<MarginThinkingState :definition="definition" @change="handleCheckpoint" />' structure-id="mg-ts-structure" tabs-aria-label="Thinking state">
      <MarginGuidePreview label="Relay · Sessions investigation"><MarginThinkingStateDemo /></MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <p>Use for agent work that lasts long enough to need operator trust: investigating PR readiness, comparing task state, or preparing a recommendation before a risky action.</p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>Avoid for instant tasks, raw private chain-of-thought, sensitive logs, or as a substitute for an approval interface.</p>
    <h2 id="installation">Installation</h2>
    <p>Copy the Vue component, JSON fixture, and scoped CSS. Mount under the Margin shell with <code>html[data-tpl='margin']</code> and supply the surface, ink, muted, line, soft, bg, accent, and motion tokens.</p>
    <PrlCopyBlock label="Install thinking state" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Advance check moves one snapshot. Pause session freezes advancement; Resume session re-enables it. Reset restores run.initialStep and Investigating view. Composing shows the current recap. No timers, network calls, task updates, or merges occur.</p>
    <PrlCopyBlock label="Observe checkpoints" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>API</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, description] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ description }}</td></tr></tbody></table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab moves through view buttons, hypothesis summaries, and enabled session controls. Enter / Space activates buttons and expands native details. On completion, focus moves to Reset because advancement is disabled. Other actions retain focus; there are no global shortcuts.</p>
    <h2 id="accessibility">Accessibility</h2>
    <p>Native progress has a visible percentage and accessible label. Ordered checks identify the current step with aria-current. View buttons expose aria-pressed; hypothesis disclosures use native details/summary. A polite, atomic live status announces session actions. Text labels accompany all statuses. Focus uses a 2px #6389ea outline with a 3px offset.</p>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Below 860px the execution path and evidence panels stack. Below 560px metrics form two columns, the header stacks, and session buttons fill the width. Long context and evidence wrap.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Keep the JSON, THINKING_STATE_SCHEMA, and event documentation aligned. Supply ordered snapshots with unique step and hypothesis ids and bounded percentages. Confidence is an evidence estimate, not a guarantee. Preserve the review boundary and use concise operator-facing evidence without exposing hidden reasoning. A production adapter must obtain real session updates and approvals separately.</p>
  </div>
</template>
