<script setup>
import { computed } from 'vue'
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import IntelligentUiNotesBlock from '../intelligent-ui-notes/IntelligentUiNotesBlock.vue'
import { agentAnalyticsIntelligentUiSpec } from '../intelligent-ui-notes/agent-analytics.mjs'
import AnalyticsScreenDemo from './AnalyticsScreenDemo.vue'
import definition from './agent-analytics.json'
import '../margin-agent-analytics.css'
import '../felix-agent-analytics.css'

const props = defineProps({
  surface: { type: String, default: 'margin' },
})

const felix = computed(() => props.surface === 'felix')
const intelligentUiSpec = computed(() => agentAnalyticsIntelligentUiSpec(props.surface))
const Preview = computed(() => (felix.value ? FelixGuidePreview : MarginGuidePreview))

const installSnippet = computed(() => felix.value
  ? `import AgentAnalytics from './analytics-screens/AgentAnalytics.vue'\nimport './felix-agent-analytics.css'\n\n<AgentAnalytics theme="felix" />`
  : `import AgentAnalytics from './analytics-screens/AgentAnalytics.vue'\nimport './margin-agent-analytics.css'\n\n<AgentAnalytics theme="margin" />`)

const usageSnippet = computed(() => `<AgentAnalytics\n  theme="${felix.value ? 'felix' : 'margin'}"\n  project="Support Copilot"\n  :loading="loading"\n  :empty="empty"\n  @export="downloadRange"\n/>`)

const apiRows = [
  ['theme', '"margin" | "felix"', '"margin"', 'Token surface.'],
  ['project', 'string', '"Support Copilot"', 'Project in the head. A click opens the project switch.'],
  ['projects', '{ name, sub? }[]', 'sample projects', 'Projects in the switch, with a line under each.'],
  ['loading', 'boolean', 'false', 'Gray numbers, chart, and rows.'],
  ['empty', 'boolean', 'false', 'Dashes in the strip and No runs yet in place of the chart.'],
  ['tab', '(tab) => void', '—', 'Called when another tab is picked. Non-Models tabs announce that this screen shows Models.'],
  ['export', '(range) => void', '—', 'Export for the current period.'],
]
</script>

<template>
  <div class="mg-analytics-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/analytics-screens/agent-analytics.json"
      :schema-fields="[{ field: 'type', role: 'Discriminator agent-analytics.' }, { field: 'project', role: 'Initial project name.' }, { field: 'defaultTab', role: 'Models is the composed tab.' }]"
      :code-snippet="usageSnippet"
      structure-id="mg-agent-analytics-structure"
      tabs-aria-label="Agent analytics"
    >
      <component :is="Preview" :label="felix ? 'Felix · Agent analytics' : 'Margin · Agent analytics'">
        <AnalyticsScreenDemo kind="agent" :theme="felix ? 'felix' : 'margin'" />
      </component>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Showing which models a project's agents use, how much, and how well.</li>
      <li>An analytics page with a project switch, key numbers, a multi-line chart, and a table that belong together.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Spend by provider inside a chat.</li>
      <li>One agent's tool calls — use a run inspector instead.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the Vue component, fixture data, and the scoped stylesheet onto the {{ felix ? 'Felix' : 'Margin' }} token surface.</p>
    <PrlCopyBlock label="Install agent analytics" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead><tr><th>Prop / Event</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
      <tbody>
        <tr v-for="[name, type, def, desc] in apiRows" :key="name">
          <td><code>{{ name }}</code></td><td><code>{{ type }}</code></td><td><code>{{ def }}</code></td><td>{{ desc }}</td>
        </tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>←</kbd> / <kbd>→</kbd>: move between tabs and between periods.</li>
      <li><kbd>Tab</kbd>: legend model buttons, then table rows.</li>
      <li><kbd>↑</kbd> / <kbd>↓</kbd>: move from row to row.</li>
      <li><kbd>Enter</kbd>: on a row, show just that model; again to show all. On a legend item, show or hide its line.</li>
      <li><kbd>←</kbd> / <kbd>→</kbd> on the chart: step the day readout.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Each row is named with the model, maker, and its numbers. Legend items are toggle buttons with <code>aria-pressed</code>.</li>
      <li>The chart is focusable and reads the day as you step through points.</li>
      <li>Focus rings show for keyboard users. Hidden series stay named in the legend, not by color alone.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>Pointing at a row or legend item fades the other lines so its own stands out. Share bars grow when the period changes. Under reduced motion, fades and bar growth are instant and every value stays visible.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>Key numbers go two by two on narrower containers. The table drops success and last used, then cost on the narrowest width.</li>
      <li>The chart keeps its full width. At 375px there is no horizontal overflow; controls are at least 44px and date inputs are 16px.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep <code>/margin/examples/agent-analytics</code> and <code>/felix/agent-analytics</code> aligned.</li>
      <li>Period changes rescale runs, tokens, cost, and the chart together. Legend toggles update the token total.</li>
      <li>Preview export, runs, and view-all actions announce locally.</li>
    </ul>
    <IntelligentUiNotesBlock :spec="intelligentUiSpec" />
  </div>
</template>
