<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginHoverCardDemo from './MarginHoverCardDemo.vue'
import definition from './hover-card.json'
import { HOVER_CARD_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginHoverCard from './hover-card/MarginHoverCard.vue'
import definition from './hover-card/hover-card.json'
import './margin-hover-card.css'

<MarginHoverCard :definition="definition" />`
const usageSnippet = `<MarginHoverCard
  :definition="definition"
  :open-delay="180"
  :close-delay="220"
  @open="({ repository, number }) => openInRelay(repository, number)"
/>`
const apiRows = [
  ['definition', 'Object; defaults to hover-card.json. Contains type, title, subtitle, pullRequests. An empty list renders an empty state.'],
  ['pullRequests[]', 'Unique id, number, repository, title, summary, state (Open or Draft), author, updated, branch, base, worktree, additions, deletions, approvals, unresolvedNotes, checks.'],
  ['checks[]', 'Unique name and state: Passed, Running, Failed, or Queued. Status is always written as text.'],
  ['theme', 'String, default margin. Mount within the Margin token scope (html[data-tpl="margin"]).'],
  ['openDelay / closeDelay', 'Numbers in milliseconds, defaults 180 / 220. Mouse-only opening delay; closing delay permits travel into the card. Negative values are clamped to zero.'],
  ['open', 'Event payload: { id, repository, number }. The host owns navigation. Hovering never emits it.'],
]
</script>

<template>
  <div class="mg-hc-doc">
    <p>Inspect Relay pull requests before leaving the current task. Each chip reveals branch, worktree, review notes, and CI checks using synthetic GitHub context.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/hover-card/hover-card.json"
      :schema-fields="HOVER_CARD_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-hc-structure" tabs-aria-label="Hover card">
      <MarginGuidePreview label="Relay · Related PR chips"><MarginHoverCardDemo /></MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul><li>Provide quick PR context from a compact chip or link.</li><li>Help operators disambiguate several related PRs before opening one.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Do not put critical actions or the only copy of important status in a transient preview.</li><li>Use a full PR page for code review, merge approval, or long discussions.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the Vue component, JSON fixture, and CSS together. Load Margin surface, ink, muted, line, soft, and motion tokens in the host.</p>
    <PrlCopyBlock label="Install hover card" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Supply trusted structured PR data and handle the open event in your router. The demo only announces simulated navigation; it never contacts GitHub or ClickUp. Replacing definition closes any open preview.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>API</th><th>Contract</th></tr></thead>
      <tbody><tr v-for="[field, role] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ role }}</td></tr></tbody>
    </table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li>Tab / Shift+Tab moves through chips and visible preview actions in DOM order. Focusing a chip opens it immediately.</li>
      <li>Enter / Space opens a chip or activates its buttons. Open in Relay emits the navigation request.</li>
      <li>Escape dismisses the preview and restores focus to its chip. Close PR preview does the same.</li>
      <li>Moving focus outside a chip and its preview dismisses it. Focus inside keeps it open even when the pointer leaves.</li>
    </ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Native buttons expose aria-expanded and aria-controls. Each nonmodal region has a unique ID and aria-labelledby title; multiple instances can coexist.</li>
      <li>The card stays available while the pointer crosses into it. It has no focus trap, and hidden cards are removed from the tab order.</li>
      <li>Touch users tap the same chip. Checks and review status use readable text, and the demo announces navigation with role="status".</li>
      <li>Use a 2px <code>#6389ea</code> focus outline with a 3px offset. Keep essential PR information in the destination page.</li>
    </ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Desktop cards sit below their chips. Below 860px the layout becomes one column and previews expand inline, avoiding viewport collisions. Below 560px the header stacks and chips fill the row. Branch names wrap; primary targets are at least 44px tall.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep hover-card.json, HOVER_CARD_SCHEMA, and agent instructions synchronized. Preserve unique PR IDs and check names.</li>
      <li>Use realistic synthetic Relay vocabulary: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks, and worktrees.</li>
      <li>Never navigate on hover or add merge actions. Emit only the documented open payload on explicit activation.</li>
      <li>Preserve pointer, focus, tap, Escape, reduced motion, and empty-state behavior when changing the fixture.</li>
    </ul>
  </div>
</template>
