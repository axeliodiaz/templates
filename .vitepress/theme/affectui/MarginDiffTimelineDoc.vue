<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginDiffTimelineDemo from './MarginDiffTimelineDemo.vue'
import definition from './data/diff-timeline.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Explain how a PR changed across review rounds.",
  "Give reviewers historical context before they leave more comments."
]
const whenNotToUse = [
  "Do not replace the actual diff viewer.",
  "Do not compress meaningful review history into one vague status line."
]
const apiRows = [
  [
    "panels",
    "Patch events, review loops, and resolution history."
  ],
  [
    "metrics",
    "Pushes, comments, and open findings counters."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move across timeline events."
  ],
  [
    "Enter / Space",
    "Open the focused diff checkpoint or comment cluster."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/diff-timeline.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A diff timeline that shows how a PR evolved across pushes, comments, and resolutions."
    preview-label="Review evolution"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/diff-timeline.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-diff-timeline-structure"
    tabs-aria-label="Diff timeline"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the diff timeline example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginDiffTimelineDemo />
  </MarginAffectUiDoc>
</template>
