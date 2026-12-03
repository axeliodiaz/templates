<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginFlowBuilderDemo from './MarginFlowBuilderDemo.vue'
import definition from './data/flow-builder.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Author or inspect automation flows visually.",
  "Show rule branching without forcing raw JSON or YAML."
]
const whenNotToUse = [
  "Do not hide advanced validation errors.",
  "Do not use the builder for tiny one-toggle settings."
]
const apiRows = [
  [
    "controls",
    "Mode switches for edit vs inspect."
  ],
  [
    "panels",
    "Trigger, condition, action, and validation panels."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move across the builder surface and property cards."
  ],
  [
    "Enter / Space",
    "Select the focused flow block."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/flow-builder.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A visual flow-builder for PR Auto-Pilot rules with clear trigger, condition, and action blocks."
    preview-label="Auto-Pilot editor"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/flow-builder.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-flow-builder-structure"
    tabs-aria-label="Flow builder"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the flow builder example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginFlowBuilderDemo />
  </MarginAffectUiDoc>
</template>
