<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginEmptyStateDemo from './MarginEmptyStateDemo.vue'
import definition from './empty-state.json'
import { EMPTY_STATE_SCHEMA } from '../margin-example-schemas.mjs'
const installSnippet = `import MarginEmptyState from '../.vitepress/theme/empty-state/MarginEmptyState.vue'
import definition from '../.vitepress/theme/empty-state/empty-state.json'
import '../.vitepress/theme/margin-empty-state.css'

<MarginEmptyState :definition="definition" />`
const usageSnippet = `<MarginEmptyState :definition="definition" @scenario-change="selectScenario" @action="handleAction" />`
</script>

<template>
  <div class="mg-es-doc">
    <p>A calm starting point for Relay. Explore first use, an over-filtered view, and a fully cleared queue, then try the next step.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/empty-state/empty-state.json"
      :schema-fields="EMPTY_STATE_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-es-structure" tabs-aria-label="Empty state documentation">
      <MarginGuidePreview label="Relay · Shared empty states"><MarginEmptyStateDemo /></MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <p>Explain why Sessions is empty on first use, why a search has no results, or why an approvals queue is fully cleared. Always provide a useful next step.</p>

    <h2 id="when-not-to-use">When not to use</h2>
    <p>Do not use this for loading, network failures, permission errors, or missing data whose cause is unknown. Those states need their own progress or recovery feedback.</p>

    <h2 id="installation">Installation</h2>
    <p>Import the Vue component, its JSON fixture, and margin-empty-state.css. Supply Margin surface, bg, ink, muted, line, soft, and motion tokens through your theme.</p>
    <PrlCopyBlock label="Installation" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>The component owns ephemeral preview state. Switching scenarios and Reset preview restore the fixture. Actions emit intent after updating local results; connect production actions in the parent.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead><tr><th>Prop / event</th><th>Contract</th></tr></thead>
      <tbody>
        <tr><td><code>definition</code></td><td>Object; defaults to empty-state.json. Supply all three canonical scenario IDs: first-use, no-results, cleared. Replacing the object resets the preview; keep nested data immutable.</td></tr>
        <tr><td><code>theme</code></td><td>String, default margin; sets data-theme. The Margin host provides design tokens.</td></tr>
        <tr><td><code>scenarios[]</code></td><td>id, number, label, surface, context, title, detail, icon, reason, guidance, resultTitle, initialQuery, initialFilters, primary, secondary, items. initialFilters contains owner (All, You, Team) and status (All, Waiting, Ready, Draft).</td></tr>
        <tr><td><code>primary / secondary</code></td><td>Action id and label. Supported IDs: start-session, open-history, clear-filters, edit-menu, open-queue, view-hoy.</td></tr>
        <tr><td><code>items[] / newSession</code></td><td>Rows have id, title, detail, status, owner. newSession is the deterministic draft shown by start-session. footerNote provides guidance beneath the preview.</td></tr>
        <tr><td><code>scenario-change</code></td><td>Emits the selected scenario ID after resetting local state.</td></tr>
        <tr><td><code>action</code></td><td>Emits { scenarioId, actionId, items } after a recovery action. items contains shallow copies of visible rows; production integrations belong in the parent.</td></tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab move through scenario buttons, search, recovery actions, and Reset preview in DOM order. Enter / Space activate native buttons. Edit menu focuses the labeled search field. Typing filters title and detail, ignoring case and surrounding whitespace. Owner and Status selects further narrow the results; Clear filters resets all three controls. No global shortcuts are registered.</p>

    <h2 id="accessibility">Accessibility</h2>
    <p>Scenario buttons expose aria-pressed inside a labeled group. Search has a visible label; decorative artwork is aria-hidden. A persistent polite role=status announces action feedback without moving focus. Recovery buttons stay mounted when results replace the empty message. Focus uses a 2px #6389ea outline with a 3px offset. Do not use color as the only status signal.</p>

    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The preview and anatomy panel use two columns on desktop and one below 860px. Below 560px the header and action buttons stack. Search fills the available width; text and result metadata wrap without horizontal scrolling.</p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Preserve the three distinct causes and the baseline recovery labels. Keep all data synthetic: Maestro, Sessions, PR Auto-Pilot, General Tasks, ClickUp, Hoy, and worktrees. Never infer an error from an empty array. Keep the JSON, EMPTY_STATE_SCHEMA, emitted payloads, and agent instructions aligned. Repeated Start session is deterministic; it shows the same synthetic draft rather than creating external work. View Hoy reuses the follow-up rows in a Hoy context.</p>
  </div>
</template>
