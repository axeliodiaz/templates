<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginUsageMeterDemo from './MarginUsageMeterDemo.vue'
import definition from './data/usage-meter.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Show quota pressure before the user launches more work.",
  "Explain how current agent usage affects the next available run window."
]
const whenNotToUse = [
  "Do not show quota with no actionable next step.",
  "Do not mix different units without clear labels."
]
const apiRows = [
  [
    "metrics",
    "Current budget, remaining headroom, and next reset window."
  ],
  [
    "panels",
    "Usage meters plus planning guidance."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through usage summaries and planning cards."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/usage-meter.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Usage meters for quota, run windows, and rate-limit planning across Relay agents."
    preview-label="Quota and run-window planning"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/usage-meter.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-usage-meter-structure"
    tabs-aria-label="Usage meter"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the usage meter example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginUsageMeterDemo />
  </MarginAffectUiDoc>
</template>
