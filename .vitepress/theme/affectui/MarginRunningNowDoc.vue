<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginRunningNowDemo from './MarginRunningNowDemo.vue'
import definition from './data/running-now.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Expose the single most important active job in a compact surface.",
  "Keep background work visible without opening a full queue view."
]
const whenNotToUse = [
  "Do not try to summarize many unrelated jobs in one pill.",
  "Do not use it as the only place to manage failures."
]
const apiRows = [
  [
    "metrics",
    "Small counters like active jobs or free slots."
  ],
  [
    "panels",
    "Header pill states and escalation path."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move to the pill or its companion action."
  ],
  [
    "Enter / Space",
    "Open the detailed queue or run view."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/running-now.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A compact running-now header pill for whatever Relay is actively doing in the background."
    preview-label="Header activity pill"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/running-now.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-running-now-structure"
    tabs-aria-label="Running now"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the running now example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginRunningNowDemo />
  </MarginAffectUiDoc>
</template>
