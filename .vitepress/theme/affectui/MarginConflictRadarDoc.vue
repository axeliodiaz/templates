<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginConflictRadarDemo from './MarginConflictRadarDemo.vue'
import definition from './data/conflict-radar.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Show where a PR or worktree is drifting away from its base branch.",
  "Surface likely merge or submit collisions before they become failures."
]
const whenNotToUse = [
  "Do not fake precision when conflict confidence is low.",
  "Do not hide the recovery path after showing the conflict risk."
]
const apiRows = [
  [
    "metrics",
    "Conflict score, stale age, and impacted files."
  ],
  [
    "panels",
    "Hot spots, competing branches, and suggested next actions."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through conflict hot spots and actions."
  ],
  [
    "Enter / Space",
    "Open the focused conflict detail or recovery action."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/conflict-radar.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A conflict-radar view for spotting merge pressure, stale worktrees, and competing changes early."
    preview-label="Conflict visibility"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/conflict-radar.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-conflict-radar-structure"
    tabs-aria-label="Conflict radar"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the conflict radar example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginConflictRadarDemo />
  </MarginAffectUiDoc>
</template>
