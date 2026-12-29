<script setup>
import { computed } from 'vue'
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import IntelligentUiNotesBlock from '../intelligent-ui-notes/IntelligentUiNotesBlock.vue'
import { revenueAnalyticsIntelligentUiSpec } from '../intelligent-ui-notes/revenue-analytics.mjs'
import AnalyticsScreenDemo from './AnalyticsScreenDemo.vue'
import definition from './revenue-analytics.json'
import '../margin-revenue-analytics.css'
import '../felix-revenue-analytics.css'

const props = defineProps({
  surface: { type: String, default: 'margin' },
})

const felix = computed(() => props.surface === 'felix')
const intelligentUiSpec = computed(() => revenueAnalyticsIntelligentUiSpec(props.surface))
const Preview = computed(() => (felix.value ? FelixGuidePreview : MarginGuidePreview))

const installSnippet = computed(() => felix.value
  ? `import RevenueAnalytics from './analytics-screens/RevenueAnalytics.vue'\nimport './felix-revenue-analytics.css'\n\n<RevenueAnalytics theme="felix" />`
  : `import RevenueAnalytics from './analytics-screens/RevenueAnalytics.vue'\nimport './margin-revenue-analytics.css'\n\n<RevenueAnalytics theme="margin" />`)

const usageSnippet = computed(() => `<RevenueAnalytics\n  theme="${felix.value ? 'felix' : 'margin'}"\n  workspace="Northline"\n  :loading="loading"\n  :empty="empty"\n  @connect="connectStore"\n  @export="downloadRange"\n/>`)

const apiRows = [
  ['theme', '"margin" | "felix"', '"margin"', 'Token surface. Felix pages pass felix.'],
  ['workspace', 'string', '"Northline"', 'Name in the sidebar.'],
  ['user', '{ name, email? }', 'Jordan Hale', 'Account button at the bottom of the sidebar.'],
  ['loading', 'boolean', 'false', 'Gray placeholders in the same cards as the figures, chart, breakdown, and products.'],
  ['empty', 'boolean', 'false', 'Header stays; figures and charts give way to No revenue yet and Connect store.'],
  ['range', '"7d" | "30d" | "90d"', '"7d"', 'Initial date range. The control can change it locally.'],
  ['navigate', '(label) => void', '—', 'Sidebar item label.'],
  ['connect', '() => void', '—', 'Empty-state Connect store.'],
  ['export / save', '(range) => void', '—', 'Toolbar actions. Previews only announce the result.'],
]
</script>

<template>
  <div class="mg-analytics-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/analytics-screens/revenue-analytics.json"
      :schema-fields="[{ field: 'type', role: 'Discriminator revenue-analytics.' }, { field: 'workspace', role: 'Sidebar workspace name.' }, { field: 'defaultRange', role: 'Initial range id.' }]"
      :code-snippet="usageSnippet"
      structure-id="mg-revenue-analytics-structure"
      tabs-aria-label="Revenue analytics"
    >
      <component :is="Preview" :label="felix ? 'Felix · Revenue analytics' : 'Margin · Revenue analytics'">
        <AnalyticsScreenDemo kind="revenue" :theme="felix ? 'felix' : 'margin'" />
      </component>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Revenue, product, or marketing dashboards that combine key figures and charts.</li>
      <li>Overview pages where a date range should refresh figures, channel lines, breakdown, and products together.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Live monitoring with many changing values — use a denser operations layout.</li>
      <li>Field-service profitability — that workspace stays on <a :href="felix ? '/felix/analytics' : '/margin/analytics'">Profitability analytics</a>.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the Vue component, chart helpers, fixture data, and the scoped stylesheet. Mount it on the {{ felix ? 'Felix' : 'Margin' }} token surface.</p>
    <PrlCopyBlock label="Install revenue analytics" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Pass <code>loading</code> or <code>empty</code> from the host. Range changes stay inside the screen unless you listen for the updated figures.</p>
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
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: sidebar, range, export, save, chart days, and account menu.</li>
      <li><kbd>Enter</kbd> / <kbd>Space</kbd>: open menus and activate the focused control.</li>
      <li><kbd>←</kbd> / <kbd>→</kbd> on a focused chart: step the day readout.</li>
      <li><kbd>Esc</kbd>: close the range, channel, account, or search layer.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>The screen is a labelled region. Sidebar items are buttons; the open page uses <code>aria-current="page"</code>.</li>
      <li>Deltas include a direction mark and favorable/unfavorable text, not color alone. Refund-rate down is marked favorable.</li>
      <li>Charts expose a text readout for the focused or hovered day. Focus rings stay visible.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>Product bars grow when the range changes. Loading placeholders shimmer. Chart hover reveals a day tooltip. Under <code>prefers-reduced-motion: reduce</code>, bar width and shimmer become instant and the tooltip still appears.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>The layout is container-based. Below 860px the sidebar stacks and key figures go two by two.</li>
      <li>At 375px the screen avoids horizontal overflow. Controls are at least 44px tall and search text is 16px.</li>
      <li>Light and dark previews both keep AA contrast.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep <code>/margin/examples/analytics</code> and <code>/felix/revenue-analytics</code> aligned. Do not replace <code>/margin/analytics</code>, which is the profitability workspace.</li>
      <li>Stat tiles are local. After the KPI board block merges, a host may swap the tile row for that block using the same 7 / 30 / 90 day ids. Do not import the unmerged module.</li>
      <li>Use fictitious Northline figures. Preview actions announce locally and do not download files.</li>
    </ul>
    <IntelligentUiNotesBlock :spec="intelligentUiSpec" />
  </div>
</template>
