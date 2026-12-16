<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import AgentToasts from '../agent-toasts/AgentToasts.vue'
import toastDef from '../agent-toasts/agent-toasts.json'
import { TOAST_SCHEMA } from '../margin-example-schemas.mjs'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'

const installSnippet = `import AgentToasts from './agent-toasts/AgentToasts.vue'
import './agent-toasts/toasts.css'

<AgentToasts theme="margin" />`

const usageSnippet = `<AgentToaster
  :items="items"
  :queued="queuedCount"
  :max="6"
  placement="bottom-right"
  mode="stage"
  v-model:expanded="deckExpanded"
  :reduced="prefersReducedMotion"
  @dismiss="onDismiss"
  @action="onToastAction"
/>`
</script>
<template>
  <div class="mg-atoast-doc">
    <MarginExampleTabs
      :definition="toastDef"
      json-path=".vitepress/theme/agent-toasts/agent-toasts.json"
      :schema-fields="TOAST_SCHEMA"
      code-snippet='<AgentToasts theme="margin" />'
      tabs-aria-label="Agent toasts"
    >
      <AgentToasts theme="margin" />
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Surfacing compact, ephemeral outcomes from agent or automation runs (deploy finished, context threshold, billing notice) without navigating away from the current screen.</li>
      <li>Stacking a short deck of recent notifications with peek compaction, optional expansion, and in-toast actions such as retry or compact context.</li>
      <li>Pairing a small data graphic (<code>ToastVisual</code>) with a title, detail line, and optional action buttons in the Margin token surface (<code>theme="margin"</code>).</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Long-form run timelines, token ledgers, or multi-node traces — use <a href="/margin/agent-orchestration">Agent orchestration</a> or <a href="/margin/agent-flame-graph">Agent Flame Graph</a> instead.</li>
      <li>Persistent crew or queue layouts — use <a href="/margin/agent-crew">Agent crew</a> or <a href="/margin/agent-router">Agent router</a>.</li>
      <li>Modal confirmations that must block the whole page — use a dialog pattern; toasts auto-hide and stay non-modal.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>
      Agent toasts ships with the Margin docs examples (`.vitepress/theme/agent-toasts/`). Copy
      <code>AgentToasts.vue</code>, <code>AgentToaster.vue</code>, <code>AgentToast.vue</code>, the
      <code>toast.*</code> modules, and <code>toasts.css</code> into a Vue 3 host that already loads Margin tokens
      (<code>html[data-tpl="margin"]</code>).
    </p>
    <PrlCopyBlock label="Install agent toasts" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>
      The preview mounts <code>AgentToasts</code>, which wraps <code>AgentToaster</code> and a demo toolbar. Use
      <strong>Play sequence</strong> for the scripted deploy → context → billing flow, or push single samples with the
      toolbar buttons. Toggle <strong>Expanded</strong> to pin the deck open, <strong>Auto-hide</strong> to pause TTL
      dismissals, and pick a <strong>Placement</strong> for the stage region.
    </p>
    <PrlCopyBlock label="Consumer toaster" :code="usageSnippet" />
    <p>
      Wire <code>@action</code> for toast buttons (<code>retry</code> on deploy failure, <code>compact</code> on context
      warnings). The demo runs <code>runRetryScript</code> / <code>runCompactScript</code> from <code>toast.sample.ts</code>;
      production hosts should call real APIs. <code>createToastStore()</code> caps the visible stack at <code>max</code> (default
      <code>6</code>) and surfaces overflow as <code>+N more</code>.
    </p>

    <h2 id="api-reference">API reference</h2>
    <h3>AgentToasts</h3>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr><td><code>theme</code></td><td><code>string</code></td><td><code>'lustro'</code></td><td>Root adapter class <code>.atoast-&lt;theme&gt;</code>. Use <code>margin</code> on Margin pages.</td></tr>
        <tr><td><code>demoState</code></td><td><code>'busy' \| 'error' \| 'queue' \| 'empty'</code></td><td>—</td><td>Optional static fixture; skips autoplay sequence when set.</td></tr>
      </tbody>
    </table>
    <h3>AgentToaster</h3>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop / event</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr><td><code>items</code></td><td><code>StackItem[]</code></td><td>—</td><td>Visible toast stack (newest last).</td></tr>
        <tr><td><code>queued</code></td><td><code>number</code></td><td>—</td><td>Hidden overflow count for the <code>+N more</code> label.</td></tr>
        <tr><td><code>max</code></td><td><code>number</code></td><td><code>6</code></td><td>Maximum simultaneous visible toasts.</td></tr>
        <tr><td><code>placement</code></td><td><code>'bottom-right' \| 'bottom-center' \| 'top-right'</code></td><td><code>'bottom-right'</code></td><td>Corner within the stage or viewport region.</td></tr>
        <tr><td><code>mode</code></td><td><code>'stage' \| 'viewport'</code></td><td><code>'stage'</code></td><td><code>stage</code> anchors inside the preview stage; <code>viewport</code> pins to the window.</td></tr>
        <tr><td><code>expanded</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Deck expanded (supports <code>v-model:expanded</code>).</td></tr>
        <tr><td><code>reduced</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Skips motion-driven enter/exit when true.</td></tr>
        <tr><td><code>spotlightId</code></td><td><code>string \| null</code></td><td><code>null</code></td><td>Dims non-matching cards during scripted focus.</td></tr>
        <tr><td><code>dismiss</code></td><td><code>(id, reason)</code></td><td>—</td><td><code>reason</code> is <code>'close'</code> or <code>'swipe'</code>.</td></tr>
        <tr><td><code>action</code></td><td><code>(id, actionId)</code></td><td>—</td><td>Primary/secondary toast button activation.</td></tr>
        <tr><td><code>pause</code> / <code>resume</code></td><td><code>(reason)</code></td><td>—</td><td>Auto-hide pause reasons: <code>hover</code>, <code>focus</code>, <code>expanded</code>, <code>autohide</code>.</td></tr>
      </tbody>
    </table>
    <p>
      Fixture contract: <code>.vitepress/theme/agent-toasts/agent-toasts.json</code> (see <strong>Structure</strong> tab).
      <code>TOAST_SCHEMA</code> in <code>margin-example-schemas.mjs</code> documents sample ids and visual kinds.
    </p>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: moves across Preview / Code / Structure tabs, demo toolbar controls, each toast card, in-toast action buttons, and close buttons in DOM order.</li>
      <li><kbd>Enter</kbd> / <kbd>Space</kbd>: activates the focused button (toolbar toggle, toast action, or dismiss).</li>
      <li><kbd>Escape</kbd>: collapses an expanded toast deck and returns focus to the control that opened the deck (<code>AgentToaster.onKey</code>).</li>
    </ul>
    <p>There is no arrow-key navigation between stacked toasts. Swipe-to-dismiss is pointer-only.</p>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Notification region: <code>role="region"</code> with <code>aria-label="Agent notifications"</code> on <code>AgentToaster</code>.</li>
      <li>Each toast card exposes <code>aria-labelledby</code> on its title; optional <code>aria-busy</code> while actions run.</li>
      <li>Dual live regions: <code>aria-live="polite"</code> and <code>aria-live="assertive"</code> announce arrivals and failures (batched with short clear timers).</li>
      <li>Overflow is textual (<code>+N more</code>) with <code>aria-hidden</code> so screen readers are not flooded with duplicate counts.</li>
      <li>Status is never color-only: titles and detail strings include outcome text; graphics are decorative (<code>aria-hidden</code> on <code>ToastVisual</code>).</li>
      <li>Focus rings follow Margin focus tokens; demo toolbar toggles expose <code>aria-pressed</code>.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>
      Shared preview entrance (<code>320ms</code>, <code>8px</code> rise,
      <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) includes the
      <code>.atoast</code> toolbar and stage. <code>toast.motion.ts</code> handles each toast:
      enter (<code>340ms</code>, opacity, <code>12px</code> rise, slight scale) and exit
      (<code>220ms</code>, slide <code>48px</code> right). Stack compaction uses
      <code>280ms</code> shifts; dismiss swipe <code>240ms</code>. New toasts respect a
      <code>400ms</code> arm guard so Play sequence does not overlap exits. Margin theme maps to the
      <code>default</code> profile. Under <code>prefers-reduced-motion: reduce</code> (or the demo toggle),
      entrances and exits snap; auto-hide timers still run.
    </p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>Wide docs layout (<code>.atoast-page</code>, max width <code>1560px</code>): the fixed-height stage keeps the toast region inside the content column when the right-hand outline is visible at <code>1280px</code>.</li>
      <li>At <code>max-width: 480px</code>, stage toasts inset with <code>8px</code> side margins and safe-area padding; card min-height drops to <code>60px</code>.</li>
      <li>Bottom-center placement uses <code>width: min(360px, calc(100% - 32px))</code> above <code>481px</code> to avoid horizontal overflow at <code>375px</code>.</li>
      <li>Toolbar controls wrap; placement <code>select</code> meets <code>44px</code> min height on narrow viewports.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Preserve <code>/margin/agent-toasts</code>, the <code>TOAST_SCHEMA</code> contract, and synthetic copy in <code>agent-toasts.json</code>.</li>
      <li>Keep <code>theme="margin"</code> on Margin routes; do not import unrelated template global CSS into VitePress.</li>
      <li>Honor <code>prefers-reduced-motion</code> and the demo reduced-motion toggle — skip enter/exit animations, keep timers.</li>
      <li>Do not wire real deploy, billing, or CI endpoints from toast actions in documentation previews.</li>
      <li>Maintain live regions and focus restoration on dismiss (<code>dismissItem</code> focus handoff).</li>
    </ul>
  </div>
</template>