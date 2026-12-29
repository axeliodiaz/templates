<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import FelixKpiBoardDemo from './FelixKpiBoardDemo.vue'
import definition from './kpi-board.json'
import { KPI_BOARD_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import FelixKpiBoard from './kpi-board/FelixKpiBoard.vue'
import definition from './kpi-board/kpi-board.json'
import './felix-kpi-board.css'

<FelixKpiBoard
  :data="definition.data"
  :ranges="definition.ranges"
  :segments="definition.segments"
  :title="definition.title"
  :setup="definition.setup"
  :action="definition.action"
/>`

const usageSnippet = `<FelixKpiBoard
  v-model:range="range"
  v-model:segment="segment"
  :data="boardData"
  :ranges="[
    { id: '7d', label: 'Last 7 days' },
    { id: '30d', label: 'Last 30 days' },
    { id: '90d', label: 'Last 90 days' },
  ]"
  :segments="[
    { id: 'all', label: 'All items' },
    { id: 'pro', label: 'Pro' },
    { id: 'team', label: 'Team' },
  ]"
  title="Dashboard"
  compare-label="vs. last period"
  current-label="This period"
  previous-label="Last period"
  :setup="{ label: 'Set up' }"
  :action="{ label: 'See full analytics' }"
  @range-change="onRangeChange"
  @segment-change="onSegmentChange"
  @setup="openSetup"
  @action="openAnalytics"
/>`

const apiRows = [
  ['data', 'Record<string, KpiBoardData>', 'definition.data', 'One data set per range id: { dates, stats, overview, focus }.'],
  ['ranges', '{ id: string; label: string }[]', 'definition.ranges', 'Options shown in the top-right date range combobox picker.'],
  ['range', 'string', 'undefined', 'Controlled range id (supports v-model:range).'],
  ['defaultRange', 'string', 'first range', 'Starting range id when uncontrolled.'],
  ['range-change (event)', '(id: string)', '—', 'Emitted when the user picks a new date range.'],
  ['segments', '{ id: string; label: string }[]', 'definition.segments', 'Optional filter inside the overview card (e.g. All items / Pro / Team); only switches the overview lines. Hidden when empty or omitted.'],
  ['segment', 'string', 'undefined', 'Controlled segment id (supports v-model:segment).'],
  ['defaultSegment', 'string', 'first segment', 'Starting segment id when uncontrolled.'],
  ['segment-change (event)', '(id: string)', '—', 'Emitted when the user picks a new overview segment.'],
  ['compareLabel', 'string', "'vs. last period'", 'Words displayed after every percentage change badge.'],
  ['currentLabel', 'string', "'This period'", 'Label for the primary line in the overview tooltip and focus legend.'],
  ['previousLabel', 'string', "'Last period'", 'Label for the dashed comparison line and previous focus total.'],
  ['formatMoney', '(value: number) => string', '$1,234.00', 'Formatter for money metrics across cards, tags, and tooltips.'],
  ['title', 'string', "'Dashboard'", 'Heading on the left of the bar above the cards.'],
  ['icon (slot)', 'Slot', 'Isometric cube SVG', 'Custom icon rendered inside the 32×32 tile at the top-left of the focus card.'],
  ['setup', '{ label: string; onClick?: () => void }', 'definition.setup', 'Small action button at the top right of the focus card (also emits @setup).'],
  ['action', '{ label: string; onClick?: () => void }', 'definition.action', 'Full-width button at the bottom of the focus card (also emits @action).'],
  ['className', 'string', "''", 'Extra class appended to the .ui-kbc root element.'],
]
</script>

<template>
  <div class="mg-kbc-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/kpi-board/kpi-board.json"
      :schema-fields="KPI_BOARD_SCHEMA"
      :code-snippet="usageSnippet"
      structure-id="mg-kbc-structure"
      tabs-aria-label="KPI board"
    >
      <FelixGuidePreview label="Felix · KPI board block (3 stat cards, comparison overview, focus card)">
        <FelixKpiBoardDemo />
      </FelixGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>The top of a dashboard: a few headline numbers with their trend, one chart that compares this period with the last, and one product or plan in focus.</li>
      <li>Sales, growth, and usage overviews of a SaaS or AI product, placed above a table or activity list.</li>
      <li>When the charts belong together — same date range, shared filter grammar — and should react as one surface.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>One metric in depth — use a dedicated <a href="/felix/components/kpi-cards">KPI card</a> or <a href="/felix/components/charts#kpis-and-progress">KPI chart</a>.</li>
      <li>Parts of a whole (shares, funnels, rankings) — KPI board only draws trends over time.</li>
      <li>Static reports built for printing or PDF export — this block is built for pointing, scrubbing, and range switching.</li>
    </ul>

    <h2 id="anatomy">Anatomy</h2>
    <ol>
      <li><strong>Header bar</strong> — optional dashboard heading on the left paired with the shared date range combobox picker on the right.</li>
      <li><strong>Three trend stat cards</strong> — headline total computed from the series sum, tinted directional change badge (respecting <code>lowerIsBetter</code>), sparkline with gradient fill, x-axis edge labels, and hover/keyboard value tag.</li>
      <li><strong>Period-comparison overview card</strong> — wider card (4 of 6 grid columns) with its own segment combobox filter, subtle horizontal gridlines, solid current-period area line, dashed previous-period line, and dual-series comparison tooltip.</li>
      <li><strong>Focus card</strong> — product icon tile, name/subtitle, compact <code>Set up</code> button, singular/plural unit readout (<code>unitOne</code>), interactive trend sparkline with live status announcement, previous/current legend, and full-width bottom action button.</li>
    </ol>

    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON fixture, and scoped stylesheet into a Vue 3 project. Mount inside the Félix token surface (<code>html.felix</code>, with <code>html.felix.felix-dark</code> for dark mode).</p>
    <PrlCopyBlock label="Install KPI board" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Bind <code>v-model:range</code> and <code>v-model:segment</code> (or rely on uncontrolled defaults) and supply one dataset per range id. Changing the date range rolls every number and glides every line; changing the segment filter updates only the overview card.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr>
          <th>Prop / Event / Slot</th>
          <th>Type</th>
          <th>Default</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="[name, type, def, desc] in apiRows" :key="name">
          <td><code>{{ name }}</code></td>
          <td><code>{{ type }}</code></td>
          <td><code>{{ def }}</code></td>
          <td>{{ desc }}</td>
        </tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: moves through the date range picker, the three stat charts, the segment filter picker, the overview chart, the focus setup button, the focus chart, and the bottom action button.</li>
      <li><kbd>Enter</kbd>, <kbd>Space</kbd>, or <kbd>↓</kbd> on a picker: opens its listbox menu.</li>
      <li><kbd>↑</kbd>, <kbd>↓</kbd>, <kbd>Home</kbd>, or <kbd>End</kbd> inside an open menu: moves the active option highlight; <kbd>Enter</kbd> picks the highlighted choice; <kbd>Esc</kbd> closes without changing anything.</li>
      <li><kbd>←</kbd>, <kbd>→</kbd>, <kbd>Home</kbd>, or <kbd>End</kbd> on any chart: steps through the points and reveals that day's tag, tooltip, or focus status line; <kbd>Esc</kbd> clears the active point.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Every card renders its headline figures as real text with <code>tabular-nums</code>; each chart is a focusable <code>role="group"</code> that announces the active point via a polite <code>role="status"</code> region.</li>
      <li>The date range and segment pickers are WAI-ARIA <code>role="combobox"</code> controls wired to <code>role="listbox"</code> menus with <code>aria-expanded</code>, <code>aria-activedescendant</code>, and <code>aria-selected</code>.</li>
      <li>Percentage changes combine directional arrows, screen-reader summaries (for example, <code>down 25.7% vs. last period</code>), and tinted badges whose good/bad polarity follows <code>lowerIsBetter</code> so meaning never relies on color alone.</li>
      <li>All foreground/background pairs meet WCAG AA (≥ 4.5:1) in both light and dark modes (including under OS <code>prefers-color-scheme: dark</code>), focus indicators use a 2px <code>#0f8c8b</code> outline, and mobile/coarse controls enforce ≥ 44px touch targets.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>On initial view, the five cards stagger-rise cleanly and each line draws in from left to right. Switching the date range rolls every number smoothly while morphing each polyline from the previous range to the new one — even when series lengths change (7 days, 30 days, 13 weeks). Switching the overview segment applies that same roll and glide exclusively to the overview card while the other four cards stay still. Hovering or arrow-stepping shows a dot and compact tag on small cards, a dual-series comparison tooltip on the overview card, and a dot plus live status announcement on the focus card. Under <code>prefers-reduced-motion: reduce</code>, all transitions and draws become immediate.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>Uses CSS container queries (<code>container-type: inline-size</code> on <code>.ui-kbc</code>) so the layout follows its own container width rather than the browser viewport.</li>
      <li>Above <code>820px</code>: three small cards sit across the top row above the 4-column overview card and 2-column focus card.</li>
      <li>At or below <code>820px</code>: the overview card and focus card each span the full 6 columns while the three trend cards remain side by side.</li>
      <li>At or below <code>600px</code>: all cards stack into a single column with an <code>8px</code> gap and ≥ 44px touch targets on buttons and listbox options.</li>
      <li>Dark mode switches under <code>html.felix.felix-dark</code>, <code>.lab-dark</code>, <code>.dark</code>, or <code>[data-theme="dark"]</code>. A light preview on a dark Félix page uses <code>.lab-light</code> so linen tokens stay isolated.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Series may have different numbers of points per range (for example 7 days, 30 days, and 13 weeks) — <code>FelixKpiBoard</code> resamples and glides smoothly between them.</li>
      <li>A stat card's headline value is always computed as the sum of its numeric <code>series</code>; <code>previous</code> is the prior-period total and drives the percentage change badge.</li>
      <li>Non-numeric points (<code>null</code>, <code>undefined</code>, <code>NaN</code>) count as <code>0</code> in totals and leave a visible break in the polyline; a <code>previous</code> total of <code>0</code> omits the change badge instead of showing <code>+0%</code>.</li>
      <li><code>focus.unitOne</code> sets the singular word when the count is exactly <code>1</code>; if omitted, a trailing <code>s</code> is trimmed (<code>"1 license"</code>). Long labels truncate with an ellipsis and expose full text via <code>title</code>, while numbers never truncate.</li>
      <li>The date range picker lives in the top bar because it updates every card; the segment picker lives inside the overview card and updates only <code>overview.segments</code>.</li>
      <li>Preserve the canonical <code>/felix/kpi-board</code> route, the <code>.ui-kbc</code> / <code>.ui-statc</code> / <code>.ui-trc</code> scoped CSS surface on Felix tokens, and the <code>KPI_BOARD_SCHEMA</code> contract in <code>margin-example-schemas.mjs</code>.</li>
    </ul>
  </div>
</template>
