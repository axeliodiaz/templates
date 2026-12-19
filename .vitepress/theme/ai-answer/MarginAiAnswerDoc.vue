<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginAiAnswerDemo from './MarginAiAnswerDemo.vue'
import definition from './ai-answer.json'
import { AI_ANSWER_SCHEMA } from '../margin-example-schemas.mjs'
import IntelligentUiNotesBlock from '../intelligent-ui-notes/IntelligentUiNotesBlock.vue'
import { aiAnswerIntelligentUiSpec } from '../intelligent-ui-notes/ai-answer.mjs'

const intelligentUiSpec = aiAnswerIntelligentUiSpec('margin')

const installSnippet = `import MarginAiAnswer from './ai-answer/MarginAiAnswer.vue'
import definition from './ai-answer/ai-answer.json'
import './margin-ai-answer.css'

<MarginAiAnswer
  :question="definition.question"
  :sources="definition.sources"
  :answer="definition.answer"
  :follow-ups="definition.followUps"
  :framed="true"
/>`

const usageSnippet = `<MarginAiAnswer
  :question="question"
  :sources="sources"
  :answer="streamedAnswer"
  :streaming="isGenerating"
  :animate="true"
  :speed="38"
  :follow-ups="followUps"
  :feedback-reasons="['Not accurate', 'Wrong source', 'Too long', 'Out of date']"
  :framed="true"
  @stop="abortGeneration"
  @regenerate="retryAnswer"
  @copy="(text) => trackCopy(text)"
  @feedback="(value, reason) => recordFeedback(value, reason)"
  @follow-up="(nextQuestion) => askFollowUp(nextQuestion)"
/>`

const apiRows = [
  ['question', 'string', 'definition.question', 'Shown as the primary heading above the source row.'],
  ['sources', 'AnswerSource[]', 'definition.sources', 'Consulted sources with { id?, title, name, subtitle?, snippet?, href?, icon?, domain? }. Up to 3 cards render on desktop (2 below 480px) plus an expandable +N tile.'],
  ['answer', 'string', 'definition.answer', 'Blank lines create paragraphs, lines starting with "- " create a bulleted list, **bold** adds emphasis, and [1] or [1,3] render 1-based citation chips. Appending text continues streaming; replacing text restarts.'],
  ['streaming', 'boolean', 'false', 'Keeps the pulsing cursor, "Reading N sources" status, aria-busy="true", and Stop button active while more text is arriving from the model.'],
  ['animate', 'boolean', 'true', 'Streams words in progressively with a soft blur fade-in and citation pop. Set false (or enable prefers-reduced-motion) to render immediately.'],
  ['speed', 'number', '38', 'Streaming cadence in words per second while animate is active.'],
  ['followUps', 'string[]', 'definition.followUps', 'Related follow-up questions rendered as clickable chips below the completed answer.'],
  ['feedbackReasons', 'string[]', "['Not accurate', 'Wrong source', 'Too long', 'Out of date']", 'Quick-select reasons offered inside the negative feedback panel when thumbs down is pressed.'],
  ['framed', 'boolean', 'false', 'Wraps the answer in a bordered Margin surface card with elevation. When false, inherits the thread, panel, or sheet behind it.'],
  ['className', 'string', "''", 'Additional classes appended to the .ui-aia root element.'],
  ['stop (event)', '()', '—', 'Emitted when Stop is pressed during streaming so the host can cancel its in-flight request.'],
  ['regenerate (event)', '()', '—', 'Emitted when Regenerate is pressed; resets feedback and streams the answer again.'],
  ['copy (event)', '(text: string)', '—', 'Emitted after Copy with the plain-text answer (markup stripped) followed by a numbered source list.'],
  ['feedback (event)', "(value: 'up' | 'down', reason?: string)", '—', 'Emitted on thumbs up or when negative feedback is submitted with the chosen reason.'],
  ['follow-up (event)', '(question: string)', '—', 'Emitted when a follow-up question chip is clicked.'],
]
</script>

<template>
  <div class="mg-aia-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/ai-answer/ai-answer.json"
      :schema-fields="AI_ANSWER_SCHEMA"
      :code-snippet="usageSnippet"
      structure-id="mg-aia-structure"
      tabs-aria-label="AI answer"
    >
      <MarginGuidePreview label="Margin · Grounded AI answer with sources & citations">
        <MarginAiAnswerDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Answers from an assistant that searched docs, the web, or connected tools and needs to prove where each claim came from.</li>
      <li>Research, support, or knowledge-base workflows where people verify the underlying source before acting on a recommendation.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Casual chat replies without sources — a plain message bubble or <a href="/margin/message-actions">Message actions</a> is lighter.</li>
      <li>Long-form documents or multi-file code dumps — AI answer is tuned for concise paragraphs, lists, and inline citations.</li>
    </ul>

    <h2 id="anatomy">Anatomy</h2>
    <ol>
      <li><strong>Header &amp; status</strong> — the user's question followed by live retrieval status (<code>Reading 6 sources</code> while streaming, updating on completion or stop).</li>
      <li><strong>Source cards &amp; <code>+N</code> tile</strong> — scannable strip of consulted sources (favicon badge, title, short summary) showing up to 3 cards on desktop or 2 below <code>480px</code>, with an expandable <code>+N</code> tile for remaining sources.</li>
      <li><strong>Streamed answer &amp; citation chips</strong> — structured paragraphs, bold terms, bulleted lists, and numbered inline <code>&lt;button&gt;</code> citation chips linked to a floating source preview popover.</li>
      <li><strong>Action bar &amp; negative feedback panel</strong> — Copy (with visual confirmation), Regenerate, thumbs up, thumbs down (opening the reason picker and submit/cancel controls), plus the live pulsing indicator and Stop button while streaming.</li>
      <li><strong>Follow-up question chips</strong> — related prompts underneath the actions that trigger a new grounded answer when clicked.</li>
    </ol>

    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON fixture, and scoped stylesheet into a Vue 3 project. Mount inside Margin's scoped Bootstrap 6 token surface (<code>html[data-tpl='margin']</code> with <code>.lab.b2-bs6.b2-margin</code>).</p>
    <PrlCopyBlock label="Install AI answer" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Pass <code>question</code>, <code>sources</code>, and <code>answer</code> to stream a grounded response with inline citation previews. Toggle <code>streaming</code> while tokens are still arriving, handle <code>@stop</code> to abort generation, and listen to <code>@follow-up</code> to chain related questions.</p>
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
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: moves sequentially through source cards, the <code>+N</code> expansion button, inline citation chips, action buttons (or Stop while streaming), feedback reason controls, and follow-up chips.</li>
      <li><kbd>Enter</kbd> or <kbd>Space</kbd>: activates the focused button, toggles citation previews on touch/keyboard, expands or collapses <code>+N</code> sources, selects feedback reasons, or triggers a follow-up question.</li>
      <li><kbd>Escape</kbd>: closes the active citation source preview popover while keeping focus on the citation chip.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Inline citation chips are native <code>&lt;button&gt;</code> elements named after their source (for example, <code>Source 1: Wikipedia</code>) with <code>aria-expanded</code> and <code>aria-describedby</code> linked to a <code>role="tooltip"</code> preview card.</li>
      <li>The answer body exposes <code>aria-busy="true"</code> while streaming and flips to <code>"false"</code> once complete or stopped so assistive tech avoids reading half-finished sentences prematurely.</li>
      <li>Copy confirmation, stop/regenerate events, source expansion, and feedback submissions are announced inside a polite <code>aria-live="polite"</code> status region.</li>
      <li>All foreground/background pairs meet WCAG AA (≥ 4.5:1) in both light and dark modes (including under OS <code>prefers-color-scheme: dark</code>), focus indicators use a 2px <code>#6389ea</code> outline, and mobile standalone controls enforce ≥ 44×44px touch targets.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>Source cards stagger in while the status reads <code>Reading 6 sources</code>. Answer words fade in from a light blur as streaming advances, citation chips pop cleanly into place, and a pulsing dot tracks the growing tip alongside the live Stop indicator. Hovering or focusing a citation chip highlights its source card (or the <code>+N</code> tile when collapsed), and hovering a card or tile highlights its matching chips. Under <code>prefers-reduced-motion: reduce</code>, the full answer appears immediately with all animations, blurs, and pulses disabled.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>Fills its container cleanly up to <code>680px</code> without horizontal overflow across mobile (<code>375px</code>), tablet, and desktop viewports.</li>
      <li>Shows up to 3 source cards + <code>+N</code> in a single row at <code>≥ 480px</code>, and switches below <code>480px</code> to 2 source cards + <code>+N</code> (first card spanning full width above the second card and <code>+N</code> tile) so titles and summaries stay readable.</li>
      <li>Tapping any citation chip opens its source preview popover clamped inside the card bounds; tapping outside or pressing <kbd>Escape</kbd> dismisses it.</li>
      <li>Action buttons, Stop, <code>+N</code>, feedback controls, and stacked follow-up chips enforce ≥ 44×44px touch targets on mobile. Light and dark themes use scoped CSS tokens with explicit <code>color-scheme: light</code> isolation on light previews.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <IntelligentUiNotesBlock :spec="intelligentUiSpec" />
    <ul>
      <li>Preserve the canonical <code>/margin/ai-answer</code> route, the <code>.ui-aia</code> / <code>.mg-aia-demo</code> scoped CSS surface on Bootstrap 6 (<code>.lab.b2-bs6.b2-margin</code> + <code>.lab-dark</code>), and the <code>AI_ANSWER_SCHEMA</code> contract in <code>margin-example-schemas.mjs</code>.</li>
      <li>Keep citation parsing deterministic (escaped text nodes, never raw <code>v-html</code>) and maintain 1-based indexing between <code>[n]</code> markers and <code>sources</code>.</li>
      <li>Never perform live network fetches inside documentation previews; follow-up prompts should stream deterministic synthetic answers from <code>ai-answer.json</code>.</li>
      <li>Keep <code>color-scheme: light</code> explicitly set on light previews so OS dark mode never bleeds dark system surfaces behind light Margin demos, and keep all contrast pairs ≥ 4.5:1 AA.</li>
    </ul>
  </div>
</template>
