<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginModelPickerDemo from './MarginModelPickerDemo.vue'
import definition from './data/model-picker.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Choose between fast, balanced, and deep-reasoning models before a run starts.",
  "Surface constraints like context window or cost class inline."
]
const whenNotToUse = [
  "Do not show it when the model is fixed by automation.",
  "Do not bury critical limits like cost class or speed in hover-only affordances."
]
const apiRows = [
  [
    "controls",
    "Segmented selection for task profile or pricing mode."
  ],
  [
    "metrics",
    "Quick comparison chips for speed, context, and cost."
  ],
  [
    "panels",
    "Model cards and decision guidance."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move across model filters and cards."
  ],
  [
    "Enter / Space",
    "Choose the focused model card."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/model-picker.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A model picker for Maestro that compares speed, quality, and cost with Relay-specific labels."
    preview-label="Maestro model selection"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/model-picker.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-model-picker-structure"
    tabs-aria-label="Model picker"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the model picker example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginModelPickerDemo />
  </MarginAffectUiDoc>
</template>
