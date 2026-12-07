<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginDiffTimelineDemo from './MarginDiffTimelineDemo.vue'
import definition from './diff-timeline.json'
import { DIFF_TIMELINE_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginDiffTimeline from './diff-timeline/MarginDiffTimeline.vue'
import definition from './diff-timeline/diff-timeline.json'
import './margin-diff-timeline.css'

<MarginDiffTimeline :definition="definition" />`
const usageSnippet = `<MarginDiffTimeline
  :definition="definition"
  @select="({ eventId, commit }) => inspectCheckpoint(eventId, commit)"
  @resolution-change="({ eventId, resolved }) => recordPreviewState(eventId, resolved)"
/>`
</script>

<template>
  <div class="mg-dt-doc">
    <p>A review history for Relay: inspect each push, read the findings that shaped it, and trace resolutions without reconstructing a whole review loop.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/diff-timeline/diff-timeline.json" :schema-fields="DIFF_TIMELINE_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-dt-structure" tabs-aria-label="Diff timeline example">
      <MarginGuidePreview label="Relay · Review studio · PR #248">
        <MarginDiffTimelineDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <ul><li>Explain how a PR changed across review rounds.</li><li>Give reviewers historical context before they leave more comments.</li><li>Answer what changed since the last checkpoint in PR Auto-Pilot.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Do not replace the actual diff viewer: these are patch excerpts.</li><li>Do not compress meaningful review history into one vague status line.</li><li>Use GitHub for authoritative thread status and merge decisions.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON fixture, and CSS together. Mount under <code>html[data-tpl='margin']</code> with Margin tokens loaded. Vue 3 is required.</p>
    <PrlCopyBlock label="Install diff timeline" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Filter by event kind, select a checkpoint to inspect its excerpt, or resolve and reopen a comment locally. The demo makes no network requests. Selection and resolution state are internal; replacing the definition resets both and the active filter.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <ul>
      <li><code>definition: Object</code> defaults to the bundled JSON. Provide <code>meta</code>, chronological <code>events</code>, and <code>footerNote</code>. Empty event arrays are supported.</li>
      <li><code>theme: String = 'margin'</code> sets the root data attribute; styling uses the surrounding Margin tokens.</li>
      <li><code>defaultEventId</code> chooses the initial event; missing or invalid IDs fall back to the first visible event.</li>
      <li>Each event has unique <code>id</code>, <code>kind</code> (push, comment, resolution), <code>time</code>, ISO <code>datetime</code>, <code>actor</code>, <code>title</code>, <code>detail</code>, and <code>commit</code>. Display times are UTC.</li>
      <li>Push <code>files[]</code> contain <code>path</code> and <code>lines[]</code> with <code>kind</code> (context, add, remove) and <code>text</code>. Excerpts are relative to the previous checkpoint; totals count excerpt lines only.</li>
      <li>Comments supply <code>path</code>. Resolutions supply <code>commentId</code> pointing to an earlier comment. These seed the current local resolved state; historical events remain immutable.</li>
      <li><code>select</code> emits <code>{ eventId, commit }</code> on explicit button or arrow selection. Automatic filter fallback does not emit.</li>
      <li><code>resolution-change</code> emits <code>{ eventId, resolved }</code> after a local comment toggle. The host handles any persistence. Counters reflect the entire current preview, independent of filter or checkpoint.</li>
    </ul>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab follows filters, chronological event buttons, then the comment action.</li><li>Enter / Space activates native buttons.</li><li>ArrowUp / ArrowDown selects and focuses the adjacent visible event; Home / End selects the first or last. Navigation stops at list boundaries and stays inside the component.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>Named filter group and history navigation use native buttons with <code>aria-pressed</code>. The ordered list preserves chronology.</li><li>Selection and resolution feedback use a polite <code>role="status"</code> region. UTC timestamps have machine-readable datetime values.</li><li>Text labels distinguish open findings and resolutions. Diff prefixes (+ / −) distinguish additions and removals without color.</li><li>Focus uses a 2px <code>#6389ea</code> outline with 3px offset. Empty filters show guidance and clear stale details.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The history and detail columns collapse below 860px. Below 560px the header stacks. Controls wrap, file paths break, and long patch lines scroll only inside the code excerpt.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep fixture, DIFF_TIMELINE_SCHEMA, and agent instructions aligned. Use unique stable event IDs and chronological UTC times.</li><li>Preserve Relay vocabulary: Maestro, ClickUp lifecycle sync, PR Auto-Pilot, worktrees, and review checkpoints.</li><li>Do not mutate the definition, invent remote success, or remove historical resolutions when a comment is reopened locally.</li><li>Retain a meaningful empty state and text alternatives to diff colors. This synthetic fixture grants no GitHub write capability.</li></ul>
  </div>
</template>
