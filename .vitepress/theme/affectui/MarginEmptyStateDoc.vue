<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginEmptyStateDemo from './MarginEmptyStateDemo.vue'
import definition from './data/empty-state.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Explain why a surface is empty and what the operator can do next.",
  "Turn blank views into action-oriented starting points."
]
const whenNotToUse = [
  "Do not use a generic “nothing here” message when a specific reason exists.",
  "Do not hide the primary recovery action."
]
const apiRows = [
  [
    "panels",
    "First-use, no-results, and cleared-state examples."
  ],
  [
    "footerNote",
    "Guidance for the next-step CTA."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move to the recovery or setup actions."
  ],
  [
    "Enter / Space",
    "Activate the focused recovery action."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/empty-state.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A flexible empty-state pattern for calm first-use, no-results, and fully-cleared Relay surfaces."
    preview-label="Structured empty states"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/empty-state.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-empty-state-structure"
    tabs-aria-label="Empty state"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the empty state example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginEmptyStateDemo />
  </MarginAffectUiDoc>
</template>
