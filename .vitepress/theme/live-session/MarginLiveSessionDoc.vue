<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import IntelligentUiNotesBlock from '../intelligent-ui-notes/IntelligentUiNotesBlock.vue'
import { liveSessionIntelligentUiSpec } from '../intelligent-ui-notes/live-session.mjs'
import MarginLiveSessionDemo from './MarginLiveSessionDemo.vue'
import definition from './live-session.json'
import { LIVE_SESSION_SCHEMA } from '../margin-example-schemas.mjs'

const intelligentUiSpec = liveSessionIntelligentUiSpec('margin')

const installSnippet = `import MarginLiveSession from './live-session/MarginLiveSession.vue'
import './margin-live-session.css'

<MarginLiveSession
  :agents="agents"
  :messages="messages"
  task="Launch the new pricing page"
  :steps="steps"
  :context="context"
  live
  @send="onSend"
/>`

const usageSnippet = `<MarginLiveSession
  :agents="session.agents"
  :messages="session.messages"
  :task="session.task"
  :steps="session.steps"
  :status="session.status"
  :context="session.context"
  :live="session.live"
  v-model:focus-agent="focusedAgent"
  :max-height="560"
  @send="({ text, to, replyTo }) => postMessage(text, to, replyTo)"
  @pause="pausePlan"
  @resume="resumePlan"
/>`

const apiRows = [
  ['agents', 'StreamAgent[]', 'fixture agents', 'Session agents — { id, name, model?, avatar? }. "you" is reserved for the operator.'],
  ['messages', 'StreamMessage[]', 'fixture messages', 'Conversation stream — { id, from, to, kind, text, at?, replyTo?, typing?, attachments?, details? }.'],
  ['task', 'string', 'fixture task', 'Accessible region label for what the team is working on.'],
  ['steps', 'SessionStep[]', 'fixture steps', 'Ordered plan — { id, title, agent, status?, duration?, startedAt? } with agent id or "you".'],
  ['status', '"running" | "paused" | "done"', '"running"', 'Plan status; drives pause/resume control.'],
  ['startedAt', 'number | Date', 'fixture', 'Session start for elapsed plan timing.'],
  ['context', '{ parts, limit, model? }', 'optional', 'Shared context window segments and token limit.'],
  ['live', 'boolean', 'false', 'When true, stream follows new messages and shows a live badge.'],
  ['focusAgent / v-model:focusAgent', 'string | null', 'null', 'Narrows stream and plan to one agent; Esc releases.'],
  ['focusAgentChange (event)', '(id: string | null)', '—', 'Emitted when an agent tab is picked or cleared.'],
  ['send (event)', '{ text, to, replyTo? }', '—', 'Composer submit — to everyone, @-named agents, or a reply target.'],
  ['pause / resume (event)', '() => void', '—', 'Plan pause and resume buttons.'],
  ['maxHeight', 'number', '560', 'Stream height when plan stacks below on narrow containers.'],
  ['className', 'string', "''", 'Extra class on `.ui-lss` root.'],
]
</script>

<template>
  <div class="mg-lss-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/live-session/live-session.json"
      :schema-fields="LIVE_SESSION_SCHEMA"
      :code-snippet="usageSnippet"
      structure-id="mg-lss-structure"
      tabs-aria-label="Live session"
    >
      <MarginGuidePreview label="Margin · Launch the new pricing page">
        <MarginLiveSessionDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>The working view of a multi-agent product: operators talk to the team, watch the plan move, and see how full the shared context gets — on one screen.</li>
      <li>Human-in-the-loop runs where agents ask mid-flight questions and answers land in the same stream.</li>
      <li>When you need to show who owns which plan step — pick an agent tab and their messages and steps stand out.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Inspecting a finished run in depth — use <a href="/margin/agent-observability">Agent observability</a> or a run inspector pattern.</li>
      <li>One agent and one user — <a href="/margin/ai-answer">AI answer</a> or a single-thread composer is simpler.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the component and scoped stylesheet into a Vue 3 project. Mount inside Margin's Bootstrap 6 token surface (<code>html[data-tpl='margin']</code> with <code>.lab.b2-bs6.b2-margin</code>).</p>
    <PrlCopyBlock label="Install Live session" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Pass <code>agents</code>, <code>messages</code>, <code>task</code>, and <code>steps</code>. Optional <code>context</code> renders a token bar under the plan. Set <code>live</code> so the stream sticks to new messages. Wire <code>@send</code>, <code>@pause</code>, and <code>@resume</code> to your session host.</p>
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
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: agent tabs, messages, composer, and context — visible <code>:focus-visible</code> rings; composer textarea does not show a ring on mouse click.</li>
      <li><kbd>←</kbd> / <kbd>→</kbd> on agent tabs: move between agents; <kbd>Home</kbd> / <kbd>End</kbd> jump to all agents / last agent.</li>
      <li><kbd>↑</kbd> / <kbd>↓</kbd> on messages: move between messages; <kbd>Enter</kbd> toggles message details.</li>
      <li><kbd>Esc</kbd>: collapse message details and release focused agent.</li>
      <li><kbd>@</kbd> in the composer opens the agent picker — <kbd>↑</kbd>/<kbd>↓</kbd> and <kbd>Enter</kbd> insert a mention.</li>
      <li><kbd>Enter</kbd> sends; <kbd>Shift</kbd>+<kbd>Enter</kbd> inserts a newline.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>The root is a labelled region named after <code>task</code>.</li>
      <li>The plan is an ordered list — the active step uses <code>aria-current="step"</code> and its elapsed time is announced with <code>aria-live="polite"</code>.</li>
      <li>Each message exposes author, recipient, kind, and time in its accessible name; handoffs and questions for you are tagged in text, not color alone.</li>
      <li>WCAG AA ≥ 4.5:1 contrast in light and dark previews; focus rings use 2px <code>#6389ea</code>; touch targets ≥ 44px and composer text ≥ 16px on mobile.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>New messages entrance-fade on mount; the active step timer ticks every second; completing a step checks off and activates the next; agent focus fades non-matching messages and plan rows; context segments grow when token counts change; typing dots animate while <code>typing</code> is set. The interactive preview autoplays once when visible (with Replay / Autoplay controls). Under <code>prefers-reduced-motion: reduce</code>, transitions are instant, typing dots and live pulse stop, and autoplay does not start.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>Side by side (container ≥ <code>860px</code>), the stream matches the height of plan + context; messages scroll inside the stream while the composer stays pinned at the bottom.</li>
      <li>Below <code>860px</code>, plan and context stack under the stream, which uses <code>maxHeight</code> (default <code>560px</code>).</li>
      <li>At <code>375px</code>, layout avoids horizontal overflow; controls meet 44px minimum height and composer font is 16px to prevent zoom on focus.</li>
      <li>Light and dark modes via CSS variables on <code>.ui-lss</code> and <code>.lab-dark</code> preview shells.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Preserve canonical <code>/margin/live-session</code>, the <code>.ui-lss</code> surface, <code>LIVE_SESSION_SCHEMA</code>, and scripted demo in <code>live-session.json</code>.</li>
      <li>Keep message kinds (<code>message</code>, <code>handoff</code>, <code>question</code>) and plan statuses synchronized between fixture, component, and agent instructions.</li>
      <li>Never perform network sends from <code>@send</code> inside documentation previews.</li>
    </ul>
    <IntelligentUiNotesBlock :spec="intelligentUiSpec" />
  </div>
</template>