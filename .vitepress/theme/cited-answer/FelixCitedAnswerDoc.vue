<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import FelixCitedAnswerDemo from './FelixCitedAnswerDemo.vue'
import definition from './cited-answer.json'
import { CITED_ANSWER_SCHEMA } from '../margin-example-schemas.mjs'
import '../felix-cited-answer.css'

const installSnippet = `import FelixCitedAnswer from './cited-answer/FelixCitedAnswer.vue'
import definition from './cited-answer/cited-answer.json'
import './felix-cited-answer.css'

<FelixCitedAnswer
  :segments="definition.segments"
  :sources="definition.sources"
  :pages-read="definition.pagesRead"
  :action="definition.action"
/>`

const usageSnippet = `<FelixCitedAnswer
  :segments="segments"
  :sources="sources"
  :pages-read="12"
  default-open="caching"
  :action="{ label: 'Follow up' }"
  @preview-change="(id) => trackPreview(id)"
  @open-source="(source) => openSource(source)"
  @copy-quote="(quote) => trackCopy(quote)"
  @action="askFollowUp"
/>`

const apiRows = [
  ['segments', 'CitedSegment[]', 'definition.segments', 'Answer in order. Each item is { text, cite?, paragraph? }. cite lists source ids (one marker each); paragraph starts a new paragraph. Spaces at the edges of text stay outside the highlight.'],
  ['sources', 'CitedSource[]', 'definition.sources', 'Numbered in this order, one chip each: { id, title, site, url?, date?, quote?, highlight?, icon?, tone? }.'],
  ['pagesRead', 'number', 'definition.pagesRead', 'Pages read while searching, shown in the head as "3 sources · 12 pages read".'],
  ['defaultOpen', 'string', 'undefined', 'Id of the source whose preview is open at first.'],
  ['action', '{ label: string } | null', 'definition.action', 'Button on the tray, e.g. Follow up. Pass null to hide it.'],
  ['framed', 'boolean', 'true', 'Draws the bordered Felix card. When false, inherits the surrounding surface.'],
  ['className', 'string', "''", 'Additional classes appended to the .ui-ca root element.'],
  ['preview-change (event)', '(id: string | null)', '—', 'Emitted when a preview opens, switches, or closes.'],
  ['open-source (event)', '(source: CitedSource)', '—', 'Emitted by Open source. The host can handle navigation; the link still has the source url.'],
  ['copy-quote (event)', '(quote: string)', '—', 'Emitted after Copy quote with the quoted passage.'],
  ['action (event)', '()', '—', 'Emitted when the tray action button is pressed.'],
]
</script>

<template>
  <div class="mg-ca-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/cited-answer/cited-answer.json"
      :schema-fields="CITED_ANSWER_SCHEMA"
      :code-snippet="usageSnippet"
      structure-id="mg-ca-structure"
      tabs-aria-label="Cited answer"
    >
      <FelixGuidePreview label="Felix · Finished answer wired to numbered sources">
        <FelixCitedAnswerDemo />
      </FelixGuidePreview>
    </MarginExampleTabs>

    <h2 id="anatomy">Anatomy</h2>
    <ol>
      <li><strong>Head</strong> — stacked source glyphs plus <code>3 sources · 12 pages read</code>.</li>
      <li><strong>Answer &amp; citation markers</strong> — finished sentences with numbered buttons. The last word of a cited sentence stays on the same line as its markers.</li>
      <li><strong>Source chips &amp; <code>+N</code></strong> — one chip per source. Long names truncate; chips wrap onto a second row; leftover chips collapse into <code>+N</code>.</li>
      <li><strong>Passage panel</strong> — named region with domain, date, title, quoted passage, matching keywords marked, plus <code>Open source</code> and <code>Copy quote</code>.</li>
      <li><strong>Tray</strong> — coverage line such as <code>5 of 6 sentences backed by a source</code>, hover captions, and an optional <code>Follow up</code> action.</li>
    </ol>

    <h2 id="variants">Variants</h2>
    <ul>
      <li><strong>Panel closed</strong> — default reading state; the passage region stays inert until a citation or chip opens it.</li>
      <li><strong>Panel open</strong> — <code>defaultOpen</code> or a click unfolds the quoted passage for that source.</li>
      <li><strong>+N sources</strong> — extra chips wrap, then collapse into <code>+N</code> when they no longer fit.</li>
      <li><strong>No action</strong> — omit the tray button by passing <code>action</code> as <code>null</code>.</li>
      <li><strong>Light / dark</strong> — scoped tokens on <code>.lab-dark</code>; light previews keep <code>color-scheme: light</code> even when the OS prefers dark.</li>
    </ul>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Search, research, and support answers where people need to check which sentence comes from which source before they trust it.</li>
      <li>A finished answer from a retrieval pipeline that already knows the passage behind each claim.</li>
      <li>Next to <a href="/felix/ai-answer">AI answer</a>: use this once the answer is done and the point is checking it, not watching it stream.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Answers that are still streaming, with follow-ups and feedback — use <a href="/felix/ai-answer">AI answer</a>.</li>
      <li>Casual chat without sources — a plain message is lighter.</li>
      <li>Long reports with dozens of sources — the tray is made for a handful of chips.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON fixture, and scoped stylesheet into a Vue 3 project. Mount inside Felix's scoped Bootstrap 6 token surface (<code>html.felix</code> with <code>.lab.b2-bs6.b2-margin</code>).</p>
    <PrlCopyBlock label="Install Cited answer" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Pass <code>segments</code> and <code>sources</code> from the finished retrieval result. Cite by source id so numbers follow source order. Handle <code>@action</code> for Follow up and <code>@preview-change</code> to track which passages people open.</p>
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
      <li><kbd>Tab</kbd>: moves through citation markers in reading order, source chips and <code>+N</code>, the preview's buttons, and the tray action.</li>
      <li><kbd>Enter</kbd> or <kbd>Space</kbd>: opens or closes the preview of a marker or chip.</li>
      <li><kbd>←</kbd> / <kbd>→</kbd> / <kbd>Home</kbd> / <kbd>End</kbd>: move between the source chips and <code>+N</code>.</li>
      <li><kbd>Esc</kbd>: closes the preview and puts focus on its chip.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Markers and chips are buttons named <code>Source 2: Latency Notes – title</code>, with <code>aria-expanded</code> and <code>aria-controls</code> pointing at the preview.</li>
      <li>Focusing a marker or chip lights up the same sentences and chip as hovering does.</li>
      <li>The preview is a named region; while closed it is inert.</li>
      <li>The tray line is announced politely — what you point at, and <code>Quote copied</code>.</li>
      <li>Foreground/background pairs meet WCAG AA (≥ 4.5:1) in light and dark modes, focus rings use a 2px <code>#0f8c8b</code> outline, chips and tray buttons enforce ≥ 44×44px, and citation markers keep a ≥ 24px-wide expanded hit area on small or coarse pointers.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>Hovering a marker gives its sentence a soft tint and lights up its chip. Hovering a chip tints every sentence that cites it and fades the rest of the answer. The preview unfolds below the source chips and folds away again; switching to another source crossfades its content in place. The tray line crossfades as captions change. Under <code>prefers-reduced-motion: reduce</code>, every tint, fade, unfold, and crossfade switches instantly.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>Fills its container up to <code>460px</code> and works from <code>300px</code> with no horizontal scroll at <code>375px</code>.</li>
      <li>Long source names truncate; chips wrap onto a second row; leftover chips collapse into <code>+N</code>.</li>
      <li>Under ~<code>360px</code> the card compacts, the preview drops its number tag, and <code>Copy quote</code> becomes icon-only while keeping its accessible name.</li>
      <li>On viewports ≤ 640px or coarse pointers, citation markers stay 18px tall with <code>vertical-align: middle</code> so cited lines match uncited lines, while an invisible hit area extends 13px above and below. Chips and buttons keep ≥ 44×44px targets.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Preserve the canonical <code>/felix/cited-answer</code> route, the <code>.ui-ca</code> / <code>.mg-ca-demo</code> scoped CSS surface on Bootstrap 6 (<code>html.felix</code> + <code>html.felix.felix-dark</code>), and the <code>CITED_ANSWER_SCHEMA</code> contract in <code>margin-example-schemas.mjs</code>.</li>
      <li>Numbers come from the order of <code>sources</code>, not from the text — cite by id, and reorder sources to renumber. Skip cite ids that are not in <code>sources</code>.</li>
      <li>Keep the last word of a cited sentence on the line with its markers. Do not fetch pages; <code>quote</code> is the passage retrieval already used.</li>
      <li>Without <code>highlight</code>, mark words of five letters or more (and numbers) that the quote shares with its citing sentences.</li>
      <li>Keep explicit <code>color-scheme: light</code> on light previews, WCAG AA contrast ≥ 4.5:1, ≥ 44×44px touch targets on chips and buttons, 18px citation markers with an expanded hit area on small or coarse pointers, and instant changes under <code>prefers-reduced-motion: reduce</code>.</li>
    </ul>
  </div>
</template>
