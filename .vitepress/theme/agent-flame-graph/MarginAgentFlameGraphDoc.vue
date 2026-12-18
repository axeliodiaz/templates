<script setup lang="ts">
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import MarginAgentFlameGraphDemo from './MarginAgentFlameGraphDemo.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import { FLAME_GRAPH_DEF } from './flame-graph-data.mjs'
import { FLAME_GRAPH_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginAgentFlameGraph from './agent-flame-graph/MarginAgentFlameGraph.vue'
import definition from './agent-flame-graph/flame-graph.json'
import './margin-agent-flame-graph.css'

<MarginAgentFlameGraph :definition="definition" />`

const usageSnippet = `<MarginAgentFlameGraph
  :definition="runDefinition"
  initial-mode="time"
  :motion="true"
  layout="auto"
/>`
</script>

<template>
  <div class="mg-fg-doc">
    <p>
      Hierarchical execution trace of a single multi-agent run. Switch between Time, Tokens, and
      Cost, filter spans by name or kind, and inspect individual blocks. On mobile viewports, the
      trace adapts into an indented hierarchy with proportional bars and a span details sheet.
      Synthetic data only.
    </p>

    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="FLAME_GRAPH_DEF"
      json-path=".vitepress/theme/agent-flame-graph/flame-graph.json"
      :schema-fields="FLAME_GRAPH_SCHEMA"
      code-snippet="<MarginAgentFlameGraph />"
      structure-id="mg-fg-structure"
      tabs-aria-label="Agent Flame Graph"
    >
      <MarginGuidePreview label="Ship v2.4 · live multi-agent run">
        <MarginAgentFlameGraphDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Explaining how wall-clock time, token volume, or USD cost are distributed across orchestrator, subagent, model, and tool spans in one run.</li>
      <li>Letting operators zoom into nested spans (click to reframe the axis), climb back with breadcrumbs or <kbd>Esc</kbd>, filter with search, and switch metric modes without leaving the Margin docs shell.</li>
      <li>Showing a mobile-friendly indented list with the same selection model as the desktop flame rows.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Multi-day workflow schedules across many runs — use <a href="/margin/workflow-run-timeline">Workflow run timeline</a>.</li>
      <li>Live queue routing — use <a href="/margin/agent-router">Agent router</a>.</li>
      <li>Editing span data in place — the fixture is read-only; hosts should pass updated <code>definition</code> objects.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy <code>MarginAgentFlameGraph.vue</code>, <code>flame-graph-data.mjs</code>, <code>flame-graph.json</code>, and scoped CSS into a Vue 3 Margin surface.</p>
    <PrlCopyBlock label="Install Agent Flame Graph" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>
      Pass <code>definition</code> (defaults to bundled JSON). Toggle metric modes (<code>time</code>, <code>tokens</code>,
      <code>cost</code>) to rescale bar widths. Search filters desktop bars and mobile rows. Click a span with children to zoom
      the flame graph to that subtree; click again or press <kbd>Esc</kbd> to zoom out one level. Breadcrumbs and the metrics
      tooltip follow the focused span. Set <code>:motion="false"</code> or rely on <code>prefers-reduced-motion</code> to disable
      the live pill pulse.
    </p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr><td><code>definition</code></td><td><code>object</code></td><td><code>FLAME_GRAPH_DEF</code></td><td>Run metadata and nested <code>spans</code> tree.</td></tr>
        <tr><td><code>initialMode</code></td><td><code>'time' | 'tokens' | 'cost'</code></td><td><code>'time'</code></td><td>Starting metric mode when valid.</td></tr>
        <tr><td><code>motion</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Enables live-run dot pulse and entrance stagger.</td></tr>
        <tr><td><code>layout</code></td><td><code>string</code></td><td><code>'auto'</code></td><td>Reserved; desktop/mobile split is CSS-driven at <code>auto</code>.</td></tr>
      </tbody>
    </table>
    <p>No emits — selection is internal. Reading the selected span from DOM events is not supported; hosts that need controlled selection must fork the component.</p>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: metric toggle group, breadcrumb buttons, search field, clear control, desktop span bars, mobile rows, sheet close.</li>
      <li><kbd>Enter</kbd> / <kbd>Space</kbd>: selects/activates the focused span button (<code>aria-pressed</code> reflects selection).</li>
      <li><kbd>Esc</kbd>: zooms out one level when the flame graph is zoomed into a subtree.</li>
    </ul>
    <p>No arrow-key grid navigation between spans. Search is a standard text input without shortcuts.</p>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Root <code>aria-label="Agent flame graph"</code>; desktop and mobile sections have their own labels.</li>
      <li>Each span button builds an accessible name via <code>spanAriaLabel()</code> (name, kind, duration, tokens, cost).</li>
      <li>Metric toggles use <code>role="group"</code> with <code>aria-pressed</code>.</li>
      <li>Live status pill exposes <code>aria-label</code> with run status text; decorative grid/ruler layers are <code>aria-hidden</code>.</li>
      <li>Mobile sheet is labeled <code>Span details</code> with an explicit close button.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>
      Shared entrance stagger (<code>320ms</code>, <code>8px</code> rise,
      <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) runs on
      <code>.mg-fg__block</code> and mobile rows when the preview mounts. The live run pill exposes a
      <code>mg-fg__live-dot</code> pulse (<code>2.2s</code> ease-in-out) while <code>motion</code> is
      <code>true</code> and the root is not <code>mg-fg--motion-off</code>. Pass <code>:motion="false"</code> or
      honor <code>prefers-reduced-motion: reduce</code> to disable the pulse and rely on instant span
      highlights. Mode and filter changes use short (<code>~140ms</code>) opacity and border transitions on bars
      and rows; no autoplay timeline scrubbing.
    </p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>Desktop flame canvas scrolls inside the card when rows exceed the viewport height or the timeline is wider than the frame; mobile breakpoint switches to <code>.mg-fg__mobile</code> list layout with proportional bar tracks.</li>
      <li>Span details sheet overlays the list on small viewports; breadcrumbs truncate with ellipsis.</li>
      <li>Search and mode controls wrap without forcing page-level horizontal scroll at <code>375px</code>.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep <code>FLAME_GRAPH_SCHEMA</code>, <code>flame-graph.json</code>, and rendered labels aligned.</li>
      <li>Preserve synthetic run id/title; do not add live telemetry hooks in docs previews.</li>
      <li>Honor reduced motion and <code>motion={false}</code> for the live dot.</li>
      <li>Metric math comes from <code>computeFlameLayout()</code> — do not hand-edit bar widths in templates.</li>
    </ul>
  </div>
</template>