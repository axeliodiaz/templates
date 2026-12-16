<script setup lang="ts">
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import MarginAgentRouterDemo from './MarginAgentRouterDemo.vue'
import MarginAgentRouterStateGallery from './MarginAgentRouterStateGallery.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import { ROUTER_DEF } from './router-data.mjs'
import { ROUTER_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginAgentRouter from './agent-router/MarginAgentRouter.vue'
import './margin-agent-router.css'

<MarginAgentRouter :motion="true" :autoplay="true" />`
</script>

<template>
  <div class="margin-ar-doc">
    <p>
      Incoming work is classified, confidence is shown, and cases route to Billing, Tech support, Sales,
      or a human. Synthetic data only.
    </p>

    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="ROUTER_DEF"
      json-path=".vitepress/theme/agent-router/router.json"
      :schema-fields="ROUTER_SCHEMA"
      code-snippet='<MarginAgentRouter :motion="true" :autoplay="true" />'
      tabs-aria-label="Agent router"
    >
      <MarginGuidePreview label="Live router (autoplay)">
        <MarginAgentRouterDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Showing how a router agent classifies live intake and assigns cases to labeled queues with confidence and load indicators.</li>
      <li>Escalating to a human lane when confidence is low or policy requires manual review.</li>
      <li>Static galleries via <code>state="empty" | "loading" | "error" | "routing" | "routed" | "escalated"</code> for docs and QA.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Deep single-run traces — use <a href="/margin/agent-orchestration">Agent orchestration</a> or <a href="/margin/agent-flame-graph">Agent Flame Graph</a>.</li>
      <li>Persistent multi-agent crew trees — use <a href="/margin/agent-crew">Agent crew</a>.</li>
      <li>Production case management with SLA enforcement — this module is illustrative; wire your own datastore and policies.</li>
    </ul>

    <h2 id="installation">Installation</h2>
  <PrlCopyBlock label="Install agent router" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>
      Live demo: <code>&lt;MarginAgentRouter :motion="true" :autoplay="true" /&gt;</code> cycles synthetic intake scenarios via
      <code>useAgentRouterFlow</code>. Static frames: set <code>state</code> and optionally <code>target</code> queue id. Toggle
      motion/autoplay in the demo toolbar with <code>aria-pressed</code>.
    </p>

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr><td><code>motion</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Enables entrance, routing beam, and lane pulse animations.</td></tr>
        <tr><td><code>autoplay</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Runs scripted intake scenarios in live mode.</td></tr>
        <tr><td><code>state</code></td><td><code>string</code></td><td><code>''</code></td><td>Static preset name (see When to use). Empty string selects live flow.</td></tr>
        <tr><td><code>target</code></td><td><code>string</code></td><td><code>'billing'</code></td><td>Queue highlight for static <code>routed</code> / <code>escalated</code> frames.</td></tr>
      </tbody>
    </table>
    <p>Fixture contract: <code>router.json</code> / <code>ROUTER_SCHEMA</code>. No public emits — observation only in docs previews.</p>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: demo toolbar toggles, intake card actions, and queue list items in DOM order.</li>
      <li><kbd>Enter</kbd> / <kbd>Space</kbd>: activates focused buttons.</li>
    </ul>
    <p>No custom arrow-key shortcuts. Retry countdown during error state is visual (<code>aria-valuenow</code> on progress) without keyboard adjustment.</p>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Card <code>aria-label="Agent router"</code>; intake and queue regions have explicit labels.</li>
      <li>Loading skeletons set <code>aria-busy</code>; routed banner uses <code>aria-live="polite"</code>.</li>
      <li>Confidence meter exposes <code>role="progressbar"</code> with value 0–100.</li>
      <li>Queue lists use <code>aria-label</code> per lane; decorative spine graphics are <code>aria-hidden</code>.</li>
    </ul>

    <h2 id="reference-states">Reference states</h2>
    <p>Full cards (~600px) — empty, loading, error, routing, routed, and escalated.</p>
    <MarginGuidePreview label="State gallery">
      <MarginAgentRouterStateGallery />
    </MarginGuidePreview>

    <h2 id="motion">Motion</h2>
    <p>
      Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise,
      <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) through
      <code>useMarginExampleMotion</code> on the router card. Autoplay scenarios animate intake → routing →
      routed: confidence steps over <code>12</code> frames, a routing beam (<code>0.9s</code>), and lane pulse
      highlights on the matched queue (<code>0.8s</code>). Loading skeleton lines shimmer while intake is pending.
      Static reference frames use <code>state=</code> presets with <code>:motion="false"</code> or
      <code>mg-ar--motion-off</code>, which sets <code>--mg-ar-motion: 0</code> and disables beam, pulse, and
      enter keyframes. Under <code>prefers-reduced-motion: reduce</code>, flow timings collapse to
      <code>60ms</code> steps and CSS motion tokens read as zero.
    </p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>
      Router cards target ~600px width; intake and queue columns stack on narrow containers. Queue lists remain scrollable
      inside the card without horizontal page overflow at <code>375px</code>.
    </p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Preserve <code>ROUTER_SCHEMA</code>, queue ids (<code>billing</code>, <code>tech</code>, <code>sales</code>, <code>human</code>), and Margin accent <code>#6389ea</code>.</li>
      <li>Static <code>state</code> presets must stay aligned with <code>router-state-presets.mjs</code>.</li>
      <li>Do not attach production ticketing APIs in documentation previews.</li>
    </ul>
  </div>
</template>