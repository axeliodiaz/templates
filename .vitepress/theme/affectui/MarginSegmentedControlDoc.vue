<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginSegmentedControlDemo from './MarginSegmentedControlDemo.vue'
import definition from './data/segmented-control.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Switch between a small number of mutually exclusive views.",
  "Expose context-preserving filters without opening a menu."
]
const whenNotToUse = [
  "Do not use it for long lists of options.",
  "Do not treat destructive or confirmatory actions as simple segments."
]
const apiRows = [
  [
    "controls",
    "Segment options and selected state."
  ],
  [
    "panels",
    "Reference examples of compact, icon-first, and status-aware segments."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move into or out of each segmented group."
  ],
  [
    "Enter / Space",
    "Select the focused segment."
  ],
  [
    "Arrow keys",
    "Optional left/right navigation inside a group when implemented."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/segmented-control.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Enhanced segmented-control demos for compact view switching across Relay surfaces."
    preview-label="Compact view switching"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/segmented-control.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-segmented-control-structure"
    tabs-aria-label="Segmented control"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the segmented control example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginSegmentedControlDemo />
  </MarginAffectUiDoc>
</template>
