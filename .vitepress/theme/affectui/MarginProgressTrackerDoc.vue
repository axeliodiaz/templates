<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginProgressTrackerDemo from './MarginProgressTrackerDemo.vue'
import definition from './data/progress-tracker.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Guide setup when a local environment or skill is partially ready.",
  "Show which prerequisites are blocking work."
]
const whenNotToUse = [
  "Do not turn setup into a generic checklist with no status.",
  "Do not hide blocking prerequisites behind collapsed copy."
]
const apiRows = [
  [
    "metrics",
    "Readiness summary and blocked count."
  ],
  [
    "panels",
    "Guide steps and environment checks."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through setup steps and actions."
  ],
  [
    "Enter / Space",
    "Open the focused setup action or check detail."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/progress-tracker.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A progress tracker and setup-guide pattern for environment health, tool readiness, and missing prerequisites."
    preview-label="Environment readiness"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/progress-tracker.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-progress-tracker-structure"
    tabs-aria-label="Progress tracker"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the progress tracker example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginProgressTrackerDemo />
  </MarginAffectUiDoc>
</template>
