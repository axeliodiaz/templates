<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginToolCallCardsDemo from './MarginToolCallCardsDemo.vue'
import definition from './data/tool-call-cards.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Show structured tool activity inside a single agent step.",
  "Summarize multiple related tool calls without flooding the transcript."
]
const whenNotToUse = [
  "Do not use it for raw logs or full traces.",
  "Do not flatten approvals and human input into tool rows."
]
const apiRows = [
  [
    "meta",
    "Header copy, badges, and route context."
  ],
  [
    "controls",
    "Optional grouped view switches like Running vs Review."
  ],
  [
    "panels",
    "Grouped rows and timelines for tool bundles and follow-up events."
  ],
  [
    "footerNote",
    "Short note clarifying what the demo is showing."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move between grouped view toggles and interactive cards."
  ],
  [
    "Enter / Space",
    "Activate a grouped control."
  ]
]
const accessibility = [
  "Use visible labels, status text, and focus rings; do not rely on color alone.",
  "Keep interactive targets keyboard reachable in DOM order.",
  "Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset."
]
const motion = [
  "Transitions use <code>var(--motion-duration)</code> for state changes and become instant under <code>prefers-reduced-motion: reduce</code>.",
  "Motion should clarify selection, state, and grouping; it should never hide the underlying data."
]
const responsive = [
  "Desktop surfaces can use a two-column grid when needed, but must collapse to one column below 860px.",
  "Panels, chips, and controls should wrap cleanly with no horizontal scrolling."
]
const aiNotes = [
  "Keep the JSON definition and the rendered preview semantically aligned.",
  "Use Relay labels and realistic synthetic data: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks, and worktrees.",
  "Prefer deterministic copy over vague placeholder language."
]
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/tool-call-cards.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Grouped tool call cards for thinking loaders, with per-call status, latency, and source context."
    preview-label="Thinking loader · grouped tool activity"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/tool-call-cards.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-tool-call-cards-structure"
    tabs-aria-label="Tool call cards"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the tool call cards example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginToolCallCardsDemo />
  </MarginAffectUiDoc>
</template>
