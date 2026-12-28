<script setup>
import MarginAgentActivityLogDemoTabs from './MarginAgentActivityLogDemoTabs.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import IntelligentUiNotesBlock from '../intelligent-ui-notes/IntelligentUiNotesBlock.vue'
import { agentActivityLogIntelligentUiSpec } from '../intelligent-ui-notes/agent-activity-log.mjs'

const intelligentUiSpec = agentActivityLogIntelligentUiSpec('margin')
const installSnippet = `import MarginAgentActivityLog from './agent-activity-log/MarginAgentActivityLog.vue'
import './margin-agent-activity-log.css'
// Mount inside a Margin token surface (html[data-tpl="margin"]).`
const usageSnippet = `<MarginAgentActivityLog
  :entries="entries"
  :agents="agents"
  task="Ship checkout copy"
  @answer="(entry, choice) => applyAnswer(entry.id, choice)"
/>`
const api = [
  ['entries[]', 'id, kind (read|edit|tool|message|test|ask|done|error), agent?, action, chip?, after?, quote?, badge?, status?, answer?, at?, group?, thread?, merges? — append-only order.'],
  ['agents[]', 'id, name, color?, person? — pixel mark from id; single agent renders blue; person uses full ink mark.'],
  ['answer', 'Event (entry, "approved" | "denied"); without a listener, questions hide Approve / Not now.'],
  ['task', 'Short run label beside the title.'],
  ['formatTime', '(at: Date) => string; defaults to locale time like 9:12 AM.'],
  ['title', 'Header label; default Activity.'],
  ['empty', 'Copy when entries is empty; default Nothing happened yet.'],
  ['className', 'Extra class on the root card.'],
  ['--aal-link', 'Rail stroke color (default #83c7fe).'],
  ['--aal-head', 'Current / running dot (default #6389ea).'],
  ['--aal-max', 'Max scroll height inside the card (default 420px).'],
]
</script>

<template>
  <div>
    <p>
      Everything an agent did on a run, written as plain sentences with files, tools, and threads as
      chips. Sub-agent lanes branch beside the main line and merge back where <code>merges</code>
      says so. Synthetic Relay data only.
    </p>

    <h2 id="preview-code">Preview / Code</h2>
    <MarginAgentActivityLogDemoTabs />

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Showing what an agent read, edited, called, and ran in one scrolling story.</li>
      <li>Runs that hand work to sub-agents, with each thread on its own lane until merged.</li>
      <li>Keeping people in the loop: quotes for messages and Approve / Not now for questions in place.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Rewinding to an earlier point — use Agent checkpoints.</li>
      <li>Parent/child trees inside one run — use Agent Tree.</li>
      <li>Duration on a time axis — use Trace Waterfall or Agent Flame Graph.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the Vue module and stylesheet. Load Margin design tokens on the host surface.</p>
    <PrlCopyBlock label="Install Agent Activity Log" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Pass entries in the order they happened. Set <code>thread</code> on sub-agent rows and <code>merges</code> on the main row that absorbs them.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead><tr><th>Prop / token</th><th>Contract</th></tr></thead>
      <tbody>
        <tr v-for="[field, description] in api" :key="field"><td><code>{{ field }}</code></td><td>{{ description }}</td></tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> focuses the log card, then chip links and Approve / Not now buttons.</li>
      <li><kbd>↑</kbd> / <kbd>↓</kbd> scroll the log once the card has focus.</li>
      <li><kbd>Enter</kbd> / <kbd>Space</kbd> opens a chip link or activates the focused answer control.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>The card is a labelled <code>role="region"</code> with a visible focus ring; the decorative rail is <code>aria-hidden</code>.</li>
      <li>Each row includes a visually hidden kind prefix (Edit:, Question:, …) before the sentence.</li>
      <li>Times use <code>&lt;time datetime&gt;</code>. The step count or Working label uses <code>aria-live="polite"</code>.</li>
      <li>Errors include a text badge; answers are written out — status is never color alone.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>New entries blur in; the latest rail segment draws with a short spark while earlier segments stay still. Running rows pulse at the dot, sweep lightly across the row, and twinkle the agent mark. Fork and merge paths bend through thread lanes. Under <code>prefers-reduced-motion: reduce</code>, rows and lines appear instantly.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Rows wrap and dot positions drive the SVG rail. Past <code>--aal-max</code> the body scrolls inside the card with faded edges and follows new entries unless the reader scrolled up. In narrow containers the task wraps below the title and the time moves under the sentence. Touch targets are at least 44px; at 375px there is no horizontal overflow.</p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <IntelligentUiNotesBlock :spec="intelligentUiSpec" />
    <ul>
      <li>Never reorder entries client-side; forks and merges come only from <code>thread</code> and <code>merges</code>.</li>
      <li>Draw agents with the generated pixel mark from <code>id</code>, not bot or sparkles icons.</li>
      <li>Keep fixtures synthetic; no credentials or private URLs in published docs.</li>
    </ul>
  </div>
</template>