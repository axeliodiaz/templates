<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import AgentOrchestration from '../agent-orchestration/AgentOrchestration.vue'
import orchestrationDef from '../agent-orchestration/orchestration.json'
import { ORCHESTRATION_SCHEMA } from '../margin-example-schemas.mjs'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'

const installSnippet = `import AgentOrchestration from './agent-orchestration/AgentOrchestration.vue'
import './agent-orchestration/orchestration.css'

<AgentOrchestration theme="margin" :data="run" :control="controlAdapter" />`
</script>
<template>
  <div class="mg-orch-doc">
    <MarginExampleTabs
      :definition="orchestrationDef"
      json-path=".vitepress/theme/agent-orchestration/orchestration.json"
      :schema-fields="ORCHESTRATION_SCHEMA"
      code-snippet='<AgentOrchestration theme="margin" />'
      tabs-aria-label="Agent orchestration"
    >
      <AgentOrchestration theme="margin" />
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Inspecting one synthetic agent run end to end: phases, nested agents and tasks, elapsed durations, and illustrative USD/token usage.</li>
      <li>Correlating three observation surfaces — horizontal <strong>Trace</strong>, exclusive <strong>Tokens &amp; cost</strong> rows, and filterable <strong>Events</strong> — against the same node selection.</li>
      <li>Demonstrating read-mostly controls (pause, resume, stop, retry) through an optional <code>control</code> adapter without implying a live provider.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Live queue routing or intake classification — use <a href="/margin/agent-router">Agent router</a>.</li>
      <li>Multi-run workflow timelines across days — use <a href="/margin/workflow-run-timeline">Workflow run timeline</a>.</li>
      <li>Nested span flame graphs for a single execution — use <a href="/margin/agent-flame-graph">Agent Flame Graph</a>.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>
      Copy <code>AgentOrchestration.vue</code>, <code>model.ts</code>, <code>orchestration.json</code>, and
      <code>orchestration.css</code> into a Vue 3 project with Margin tokens. Mount inside a scoped preview shell on docs
      pages.
    </p>
    <PrlCopyBlock label="Install agent orchestration" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>
      Pass authoritative <code>data: Run</code> to drive the module from your backend, or omit it to use the bundled fixture
      with demo tools (<strong>View state</strong>, <strong>Fail next control</strong>, <strong>Apply sample update</strong>,
      <strong>Reset example</strong>). Click nodes in the graph or list hierarchy to open the detail drawer; switch tabs to
      compare trace bars, per-task usage (exclusive, not double-counted parents), and event log filters.
    </p>
    <p>
      Optional <code>control(action, run)</code> must return <code>{ state: 'ack' | 'error', message }</code>. Successful acks
      update local simulation via <code>simulate()</code>; errors surface in the polite status strip without mutating
      selection.
    </p>

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop / event</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr><td><code>data</code></td><td><code>Run</code></td><td>fixture sample</td><td>Run graph, usage rows, events, and capability flags.</td></tr>
        <tr><td><code>control</code></td><td><code>(action, run) =&gt; Promise&lt;Ack&gt;</code></td><td>built-in simulator</td><td>Handles <code>pause</code>, <code>resume</code>, <code>stop</code>, <code>retry</code>.</td></tr>
        <tr><td><code>theme</code></td><td><code>string</code></td><td><code>'inherit'</code></td><td>Adds <code>.orch-&lt;theme&gt;</code> (use <code>margin</code> on Margin pages).</td></tr>
        <tr><td><code>selection</code></td><td><code>string | null</code></td><td>—</td><td>Emits when the selected node id changes.</td></tr>
        <tr><td><code>control</code> (event)</td><td><code>[action, Ack]</code></td><td>—</td><td>Emitted after each control attempt with adapter result.</td></tr>
      </tbody>
    </table>
    <p>
      <code>Run</code> nodes carry <code>kind</code> (<code>run</code>, <code>phase</code>, <code>agent</code>,
      <code>task</code>), <code>status</code>, UTC timestamps, optional <code>model</code>, and <code>error</code> text.
      <code>validate()</code> rejects invalid graphs before render.
    </p>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: moves across header tools, graph/list nodes, drawer close, observation tabs, trace rows, usage table buttons, and event filters.</li>
      <li><kbd>ArrowLeft</kbd> / <kbd>ArrowRight</kbd> / <kbd>Home</kbd> / <kbd>End</kbd>: moves focus among Trace / Tokens &amp; cost / Events tabs (<code>tabKey</code> on the tablist).</li>
      <li><kbd>Escape</kbd>: closes the selected-node drawer (<code>@keydown.esc</code> on the root section).</li>
    </ul>
    <p>Trace and table panels are scrollable with <code>tabindex="0"</code>; arrow keys do not pan the canvas.</p>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Root <code>section</code> uses <code>aria-label="Agent orchestration simulation"</code>.</li>
      <li>Graph/list nodes are native <code>button</code> elements with visible status text (not color alone).</li>
      <li>Drawer is an <code>aside</code> with <code>aria-label="Selected node details"</code> and an explicit close control.</li>
      <li>Observation tabs follow WAI-ARIA tabs (<code>role="tablist"</code>, <code>aria-selected</code>, <code>aria-controls</code>).</li>
      <li>Status/errors use <code>aria-live="polite"</code> on <code>.orch-notice</code>.</li>
      <li>Zoom buttons expose <code>aria-label</code> and disable at <code>0.7×</code> / <code>1.4×</code> limits.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>
      Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise,
      <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Trace rows,
      <code>.orch-events</code> items, and usage bars participate via the shared
      <code>margin-example-motion</code> selectors. Timeline <code>.orch-bar</code> segments fill from zero over
      <code>380ms</code>. Tab panels crossfade when switching Trace, Tokens &amp; cost, and Events
      (<code>margin-example-motion.css</code>). Control buttons use <code>var(--motion-duration)</code> fills and a
      <code>1px</code> press scale. Under <code>prefers-reduced-motion: reduce</code>, entrances, bar fills, and tab
      fades are instant; the run graph keeps layout without zoom animation loops.
    </p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li><code>.orch-page</code> widens the docs column to <code>1560px</code>; the orchestration card scrolls internally so the outline and sidebar stay visible at <code>1280px</code>.</li>
      <li>Header tools and canvas tools wrap on narrow widths; list view offers an equivalent hierarchy when the graph is crowded.</li>
      <li>Trace and usage tables live in horizontal scroll regions (<code>tabindex="0"</code>) rather than forcing page overflow at <code>375px</code>.</li>
      <li>Drawer stacks below the canvas on small breakpoints per <code>orchestration.css</code> flex rules.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep <code>ORCHESTRATION_SCHEMA</code>, <code>orchestration.json</code>, and agent instructions aligned on node kinds and statuses.</li>
      <li>Do not treat illustrative USD totals as billing truth; preserve <code>n/a</code> for unknown usage fields.</li>
      <li>When embedding, pass <code>theme="margin"</code> and avoid importing non-Margin global CSS.</li>
      <li>Preserve tab keyboard handling and drawer <kbd>Escape</kbd> behavior.</li>
      <li>Simulated controls must not mutate production runs without a real <code>control</code> adapter.</li>
    </ul>
  </div>
</template>