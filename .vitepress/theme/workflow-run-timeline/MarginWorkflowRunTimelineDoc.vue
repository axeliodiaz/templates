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
  :labels="{ approval: 'Human sign-off', agent: 'AI audit' }"
  @shift="(dir) => shiftWindow(dir)"
  @open="(runId) => openRunDrawer(runId)"
/>`

const apiRows = [
  ['runs', 'WorkflowRun[]', 'definition.runs', 'The runs, one per row — each with id, label, optional subject, status, optional scheduled flag, optional until timestamp past now, and ordered phases. Scheduled runs are drawn faded at their planned time; runs with until extend a continuation guide past now.'],
  ['from', 'number | Date | string', 'definition.from', 'Where the axis starts. Runs wholly before from or wholly after to are left out of the visible list.'],
  ['to', 'number | Date | string', 'definition.to', 'Where the axis ends. Ticks are spaced to fit width from 1 to 24 hours; a range under 24 hours switches to a live view in minutes or seconds, with no day row and a dashed gridline at every tick.'],
  ['now', 'number | Date | string', 'Date.now() / fixture', 'Controlled clock timestamp for the vertical now line and growing active phases. When runs is supplied without now, the now line follows real time.'],
  ['labels', 'Partial<Record<PhaseKind, string>>', 'Default kind names', 'Custom display names for the seven phase kinds in the legend and detail card: trigger, lookup, agent, approval, action, wait, record.'],
  ['shift (event)', '(dir: -1 | 1)', '—', 'Listening to @shift (or setting shiftable) renders Earlier and Later buttons beside the range header and emits -1 or 1 when activated.'],
  ['open (event)', '(id: string)', '—', 'Emitted with the run id when a run track is clicked or activated with Enter or Space.'],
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
      <MarginGuidePreview label="Margin · Invoice & vendor payout automation">
        <MarginWorkflowRunTimelineDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>People need to see the runs of an automation over hours or days — where each run is, what it waits on, and which runs failed.</li>
      <li>Invoice reconciliation, outreach sequences, lead routing, onboarding flows, and other workflows that mix integrations, AI agents, and human approvals.</li>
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
    <p>Pass <code>runs</code>, <code>from</code>, and <code>to</code> to draw tracks across a time window. Supply <code>now</code> for a deterministic or scrubbable clock, or omit it to follow real time. Attach <code>@shift</code> to reveal range navigation controls beside the header and handle <code>@open</code> to inspect a full run log. Switch between the 36h multi-day overview and 6h live view in the preview to inspect both axis scales.</p>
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
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: move from run to run and across toolbar controls in DOM order. A focused run shades its span across the time axis and opens its detail card.</li>
      <li><kbd>Enter</kbd> or <kbd>Space</kbd>: open the focused run (emits <code>open</code> with the run id).</li>
      <li><kbd>Escape</kbd>: dismiss the active run detail card while keeping focus on the current run button.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Runs are rendered as a semantic list of native buttons; each accessible name includes label, subject, written status, and time span (for example, <code>Run #1282, Vela Freight · $14,820 — Needs you, 01:00 to now</code>).</li>
      <li>The detail card for the focused or hovered run uses <code>role="tooltip"</code> linked via <code>aria-describedby</code>, listing every phase, kind, duration, and note.</li>
      <li>Run status is always written out as text (<code>Completed</code>, <code>Running</code>, <code>Needs you</code>, <code>Failed</code>, <code>Scheduled</code>) with WCAG AA ≥ 4.5:1 contrast in light and dark modes — never color alone.</li>
      <li>Focus rings use a 2px <code>#6389ea</code> outline with a 3px offset, and interactive controls meet a 44px minimum touch target on mobile.</li>
      <li>Pulsing phase halos, running sheen sweeps, and the twinkling agent mark stop completely when <code>prefers-reduced-motion: reduce</code> is active.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) via <code>useMarginExampleMotion</code>. Running phases grow with the <code>now</code> line in pink, with a hatched track fill, sweeping sheen, and a ring head whose soft halo pings. Pending human approvals draw dashed and ping faster until someone acts. Pointing at or focusing a run fades the others and shades its span across the chart. Under <code>prefers-reduced-motion: reduce</code>, entrances, pings, sheens, twinkles, and opacity transitions are disabled or instant.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>The timeline canvas maintains a minimum width of <code>620px</code> and scrolls horizontally inside its card on narrow mobile viewports (375px) without causing page overflow; the range controls, summary pills, and phase legend wrap cleanly around it.</li>
      <li>Phase labels render directly beneath segments wide enough to hold them without collisions; the detail card always lists every phase in full.</li>
      <li>Runs scroll vertically inside the chart beneath a sticky time axis, with a bottom fade indicator when additional runs lie below. Override <code>--ui-wrtc-max-height</code> (default <code>560px</code>) or pass <code>maxHeight</code> to adjust vertical height.</li>
      <li>Long run labels, subjects, phase names, and notes truncate cleanly with an ellipsis while preserving the complete text in native tooltips and the detail card. Right-to-left pages keep time progressing left to right inside the chart canvas.</li>
      <li>Light and dark modes are built in through CSS custom properties scoped to <code>.ui-wrtc</code>.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Preserve the canonical <code>/margin/workflow-run-timeline</code> route, the <code>.ui-wrtc</code> CSS token surface, and the <code>WORKFLOW_RUN_TIMELINE_SCHEMA</code> contract in <code>margin-example-schemas.mjs</code>.</li>
      <li>Keep the seven canonical phase kinds (<code>trigger</code>, <code>lookup</code>, <code>agent</code>, <code>approval</code>, <code>action</code>, <code>wait</code>, <code>record</code>) and written status badges synchronized between fixture, component, and agent instructions.</li>
      <li>Never mutate the supplied <code>runs</code> array or perform live network/ERP actions from <code>@open</code> or <code>@shift</code> handlers inside documentation previews.</li>
      <li>Verify UTC formatting so SSR and client hydration stay identical across timezones, and keep all text and 11–12px chip pairs at ≥ 4.5:1 contrast in both light and dark themes.</li>
    </ul>
  </div>
</template>
