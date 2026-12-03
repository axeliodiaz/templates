<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginNumberTickerDemo from './MarginNumberTickerDemo.vue'
import definition from './data/number-ticker.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Show small changes in counts, budget, or queue size.",
  "Help operators notice movement in top-line metrics."
]
const whenNotToUse = [
  "Do not animate numbers that change too frequently to read.",
  "Do not replace a real trend chart when historical context matters."
]
const apiRows = [
  [
    "metrics",
    "Ticker cards with value, delta, and supporting detail."
  ],
  [
    "panels",
    "Context about what changed and why."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move between the KPI cards and related panels."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/number-ticker.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A number ticker for KPI cards that makes small state changes legible without turning them into a chart."
    preview-label="Live KPI movement"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/number-ticker.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-number-ticker-structure"
    tabs-aria-label="Number ticker"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the number ticker example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginNumberTickerDemo />
  </MarginAffectUiDoc>
</template>
