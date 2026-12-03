<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginMemoryPanelDemo from './MarginMemoryPanelDemo.vue'
import definition from './data/memory-panel.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Expose what the system remembers for continuity.",
  "Let operators confirm or prune memory before it drifts."
]
const whenNotToUse = [
  "Do not expose sensitive memory without controls.",
  "Do not mix durable facts with one-off transient hints."
]
const apiRows = [
  [
    "panels",
    "Fact groups, transient hints, and memory hygiene actions."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through memory groups and actions."
  ],
  [
    "Enter / Space",
    "Open or clear the focused memory item."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/memory-panel.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A memory panel for what Relay is carrying forward between sessions, runs, or follow-ups."
    preview-label="Working memory surface"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/memory-panel.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-memory-panel-structure"
    tabs-aria-label="Memory panel"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the memory panel example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginMemoryPanelDemo />
  </MarginAffectUiDoc>
</template>
