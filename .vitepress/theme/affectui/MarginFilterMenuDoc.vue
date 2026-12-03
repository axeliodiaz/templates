<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginFilterMenuDemo from './MarginFilterMenuDemo.vue'
import definition from './data/filter-menu.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Bundle several secondary filters into one compact control.",
  "Keep the current filter state visible after the menu closes."
]
const whenNotToUse = [
  "Do not hide the primary navigation inside a filter menu.",
  "Do not make filter state invisible after selection."
]
const apiRows = [
  [
    "controls",
    "Top-level filter groups such as status, owner, or source."
  ],
  [
    "panels",
    "Visible active-chip output plus grouped menu contents."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move between filter groups and active chips."
  ],
  [
    "Enter / Space",
    "Open or apply a filter option."
  ],
  [
    "Escape",
    "Close the active menu layer."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/filter-menu.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A compact filter-menu pattern for status, owner, and source filters with visible active chips."
    preview-label="Filter menu with active chips"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/filter-menu.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-filter-menu-structure"
    tabs-aria-label="Filter menu"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the filter menu example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginFilterMenuDemo />
  </MarginAffectUiDoc>
</template>
