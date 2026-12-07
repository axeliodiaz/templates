<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginFilterMenuDemo from './MarginFilterMenuDemo.vue'
import definition from './filter-menu.json'
import { FILTER_MENU_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginFilterMenu from './filter-menu/MarginFilterMenu.vue'
import definition from './filter-menu/filter-menu.json'
import './margin-filter-menu.css'`
const usageSnippet = `<MarginFilterMenu
  :definition="definition"
  @change="({ filters, visibleIds }) => updateQueue(filters, visibleIds)"
/>`
const apiRows = [
  ['definition', 'Optional JSON definition; defaults to the bundled synthetic fixture. Replacing its identity resets selection and closes the panel. Treat nested data as immutable.'],
  ['definition.meta', 'Header eyebrow, title and subtitle.'],
  ['definition.groups', 'Three groups keyed status, owner and source. Each has a label and options with unique value (string or null) and label. Include one null option to mean unrestricted.'],
  ['definition.initialFilters', 'Initial value for each group; null or an omitted key means unrestricted. Non-null values must exist in that group’s options.'],
  ['definition.items', 'Synthetic task records: unique id, title, context, status, owner and source. Values must match group options.'],
  ['definition.footerNote', 'Persistent explanation below results.'],
  ['change', 'Emits { filters, visibleIds } after selecting, removing a chip or clearing. filters is a fresh object keyed status, owner, source. visibleIds follows fixture order. No initial emit.'],
]
</script>

<template>
  <div class="mg-fm-doc">
    <p>A compact filter-menu pattern for status, owner, and source filters with visible active chips. Narrow the Relay work queue without losing track of the current slice.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/filter-menu/filter-menu.json" :schema-fields="FILTER_MENU_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-fm-structure" tabs-aria-label="Filter menu">
      <MarginGuidePreview label="Relay · Shared controls · Synthetic work queue">
        <MarginFilterMenuDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul><li>Bundle several secondary filters into one compact control.</li><li>Keep the current filter state visible after the menu closes.</li><li>Narrow Hoy tasks, Maestro follow-ups, or PR Auto-Pilot reviews using stable dimensions.</li></ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Do not hide primary navigation inside a filter menu.</li><li>Use an advanced query builder for nested logic or multiple values per dimension.</li><li>Use a persistent sidebar if operators need every filter visible at all times.</li></ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the component, fixture and stylesheet together into a Vue 3.5+ app. Mount beneath <code>html[data-tpl="margin"]</code> with Margin tokens and <code>--motion-duration</code> defined.</p>
    <PrlCopyBlock label="Install filter menu" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Selection applies immediately. Each group accepts one value; groups combine with AND. All and Anyone store <code>null</code>. Removing a chip clears only its group; Clear all shows every task. The demo starts with Waiting review, Felix and ClickUp selected. No network requests are made.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>Field / event</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, role] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ role }}</td></tr></tbody></table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves through the trigger, open panel, chips and clear actions in DOM order. Tabbing outside closes the panel without moving focus.</li><li>Enter / Space opens Filters and focuses the selected Status radio. Space selects a focused radio; arrow keys select within its native group.</li><li>Escape, Done and Close filters close the panel and return focus to Filters. Clicking outside closes without stealing focus.</li><li>Removing a chip returns focus to Filters so focus does not disappear with the removed button.</li></ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul><li>The nonmodal disclosure uses <code>aria-expanded</code> and a unique <code>aria-controls</code> target per instance. It does not trap focus.</li><li>Native radio inputs have visible labels and fieldset legends. Text labels convey status alongside decorative dots.</li><li>Chips have explicit Remove labels. A polite live region announces result and active-filter counts, including zero matches.</li><li>Focus uses a 2px <code>#6389ea</code> outline with a 3px offset. Hidden panel controls leave the tab order.</li></ul>

    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>On desktop the compact panel is anchored under Filters with a scrollable height limit. Below 560px it flows inline at full width; task metadata stacks, chips wrap and long task titles break without horizontal scrolling.</p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep groups, initialFilters and item values aligned with the JSON fixture and FILTER_MENU_SCHEMA.</li><li>Preserve the Relay vocabulary: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks and worktrees. All records are synthetic.</li><li>Never hide the active slice when the panel closes. Preserve immediate AND filtering, deterministic ordering, empty-state recovery and keyboard focus return.</li><li>Emit local state only. Integrating persistence or backend filtering belongs to the host application.</li></ul>
  </div>
</template>
