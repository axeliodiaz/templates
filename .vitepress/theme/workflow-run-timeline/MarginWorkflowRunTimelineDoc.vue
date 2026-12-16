<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginWorkflowRunTimelineDemo from './MarginWorkflowRunTimelineDemo.vue'
import definition from './workflow-run-timeline.json'
import { WORKFLOW_RUN_TIMELINE_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginWorkflowRunTimeline from './workflow-run-timeline/MarginWorkflowRunTimeline.vue'
import definition from './workflow-run-timeline/workflow-run-timeline.json'
import './margin-workflow-run-timeline.css'

<MarginWorkflowRunTimeline
  :runs="definition.runs"
  :from="definition.from"
  :to="definition.to"
  :now="definition.now"
/>`

const usageSnippet = `<MarginWorkflowRunTimeline
  :runs="runs"
  :from="rangeStart"
  :to="rangeEnd"
  :now="clockMs"
  :labels="{ action: 'Send', wait: 'Waiting for reply', record: 'CRM' }"
  @shift="(dir) => shiftWindow(dir)"
  @open="(runId) => openRunDrawer(runId)"
/>`

const apiRows = [
  ['runs', 'WorkflowRun[]', 'definition.runs', 'The runs, one per staggered lane — each with id, label, optional subject, status, optional scheduled flag, optional until timestamp past now, and ordered phases. Scheduled runs draw as dashed placeholders at their planned time; runs with until extend an empty pending track past now.'],
  ['from', 'number | Date | string', 'definition.from', 'Where the horizontal time axis starts. Runs wholly before from or wholly after to are left out.'],
  ['to', 'number | Date | string', 'definition.to', 'Where the horizontal time axis ends. Ticks are spaced to fit the width from 1 to 24 hours; a range under 24 hours switches to a live view in minutes or seconds, with no day row and a dashed vertical gridline at every tick.'],
  ['now', 'number | Date | string', 'Date.now() / fixture', 'Controlled clock timestamp for the now pill and vertical now line. When runs is supplied without now, the now line follows real time.'],
  ['labels', 'Partial<Record<PhaseKind, string>>', 'Default kind names', 'Custom display names for the phase kinds in the bottom legend and hover card: trigger, lookup, agent, approval, action, wait, record.'],
  ['shift (event)', '(dir: -1 | 1)', '—', 'Listening to @shift (or setting shiftable) renders compact previous/next buttons beside the footer date range and emits -1 or 1.'],
  ['open (event)', '(id: string)', '—', 'Emitted with the run id when a run track pill is clicked or activated with Enter or Space.'],
  ['className', 'string', "''", 'Extra class names appended to the .ui-wrtc root element.'],
  ['maxHeight', 'string', "'560px'", 'Sets --ui-wrtc-max-height on the root to control the vertical scroll area under the sticky time axis.'],
]
</script>

<template>
  <div class="mg-wrtc-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/workflow-run-timeline/workflow-run-timeline.json"
      :schema-fields="WORKFLOW_RUN_TIMELINE_SCHEMA"
      :code-snippet="usageSnippet"
      structure-id="mg-wrtc-structure"
      tabs-aria-label="Workflow run timeline"
    >
      <MarginGuidePreview label="Margin · Outbound lead enrichment timeline">
        <MarginWorkflowRunTimelineDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>People need to see the runs of an automation over hours or days — where each run is, what it waits on, and which runs failed.</li>
      <li>Outreach sequences, lead routing, onboarding flows, approvals, and other workflows that mix integrations, AI agents, and people.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>When people build or edit the workflow itself — use <a href="/margin/flow-builder">Flow builder</a>.</li>
      <li>When a single run takes seconds and nested spans or token cost matter — use <a href="/margin/agent-observability">Agent observability</a> (Trace waterfall).</li>
      <li>When multi-agent ownership across fixed handoff lanes is the primary question — use <a href="/margin/agent-lanes">Agent lanes</a>.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON fixture, and scoped stylesheet into a Vue 3 project. Mount inside Margin's scoped Bootstrap 6 token surface (<code>html[data-tpl='margin']</code> with <code>.lab.b2-bs6.b2-margin</code>).</p>
    <PrlCopyBlock label="Install Workflow run timeline" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Pass <code>runs</code>, <code>from</code>, and <code>to</code> to draw staggered floating run tracks across a horizontal time axis with days, hours, dashed vertical gridlines, and a pill <code>now</code> marker. Inside each rounded track, phases render as colored dots joined by solid or dashed lines over a hatched elapsed fill, with pending capacity left open past <code>now</code> and scheduled runs drawn as dashed placeholders. Attach <code>@shift</code> to reveal footer range navigation buttons and handle <code>@open</code> to inspect a full run log.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr>
          <th>Prop / Event</th>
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
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: move from run track to run track (and optional footer range buttons) in DOM order. A focused run shades its span across the axis, shows start/end time chips, dims the other lanes, and opens its phase breakdown card.</li>
      <li><kbd>Enter</kbd> or <kbd>Space</kbd>: open the focused run (emits <code>open</code> with the run id).</li>
      <li><kbd>Escape</kbd>: dismiss the active phase breakdown card while keeping focus on the current run track button.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Runs are rendered as an ordered semantic list of native track buttons; each accessible name reads its label, subject, status, and times (for example, <code>Run #1283, Vela Freight – Needs you, 05:30 to now</code>).</li>
      <li>The floating card of the hovered or focused run uses <code>role="tooltip"</code> linked via <code>aria-describedby</code>, listing every phase, kind swatch (or 3×3 agent mark), note, and duration.</li>
      <li>Status is always written out as text (<code>Needs you</code>, <code>Failed</code>, <code>Running</code>, <code>Completed</code>, <code>Scheduled</code>) with WCAG AA ≥ 4.5:1 contrast in both light and dark modes — never color alone.</li>
      <li>Focus rings use a 2px <code>#6389ea</code> outline, and interactive track buttons and range controls enforce a 44px minimum touch target on mobile viewports.</li>
      <li>Pulsing phase halos, running sheen sweeps, and the twinkling agent grid stop completely when <code>prefers-reduced-motion: reduce</code> is active.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>Staggered run lanes entrance-animate on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) via <code>useMarginExampleMotion</code>. Running phases grow to the <code>now</code> line in pink with a hollow ring head whose soft halo pings, while the hatched elapsed fill carries a subtle sweeping sheen. Phases waiting on a person draw as dashed amber lines and ping faster until someone acts. Hovering or focusing a run fades the other lanes and shades its time span across the chart. Under <code>prefers-reduced-motion: reduce</code>, entrances, halos, sheens, pixel twinkles, and opacity transitions disable cleanly.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>The Gantt chart keeps a minimum canvas width of <code>530px</code> (customizable via <code>--ui-wrtc-min-width</code>) so multi-day runs fit cleanly on desktop documentation viewports and scroll horizontally inside the card on narrow mobile viewports (<code>375px</code>) without overflowing the page; subtle edge fades indicate scrollable overflow, and the footer legend and date range wrap cleanly below.</li>
      <li>Colored phase labels appear underneath tracks only when a phase segment is wide enough to hold them without collisions; the hover/focus card always lists every phase in full.</li>
      <li>Many runs scroll vertically inside the card beneath a sticky time axis, with a bottom fade indicator when more lanes lie below. Override <code>--ui-wrtc-max-height</code> (default <code>560px</code>) or pass <code>maxHeight</code> to adjust vertical height.</li>
      <li>Long run ids, subjects, phase titles, and notes truncate cleanly with an ellipsis while exposing the complete text in native tooltips and the detail card. Right-to-left pages keep time progressing left to right inside the chart canvas.</li>
      <li>Light and dark modes are built in through CSS custom properties scoped to <code>.ui-wrtc</code>, with explicit <code>color-scheme: light</code> isolation on light previews even under OS dark mode.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Preserve the canonical <code>/margin/workflow-run-timeline</code> route, the <code>.ui-wrtc</code> CSS token surface, the table-free staggered Gantt anatomy, and the <code>WORKFLOW_RUN_TIMELINE_SCHEMA</code> contract in <code>margin-example-schemas.mjs</code>.</li>
      <li>Keep the seven canonical phase kinds (<code>trigger</code>, <code>lookup</code>, <code>agent</code>, <code>approval</code>, <code>action</code>, <code>wait</code>, <code>record</code>) and written status indicators synchronized between fixture, component, and agent instructions.</li>
      <li>Never mutate the supplied <code>runs</code> array or perform live network calls from <code>@open</code> or <code>@shift</code> handlers inside documentation previews.</li>
      <li>Format axis and card times in UTC for deterministic SSR and client hydration, and keep all text and 11–12px chip pairs at ≥ 4.5:1 contrast in both light and dark themes.</li>
    </ul>
  </div>
</template>
