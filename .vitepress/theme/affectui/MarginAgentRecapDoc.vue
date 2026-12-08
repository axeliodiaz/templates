<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginAgentRecapDemo from './MarginAgentRecapDemo.vue'
import definition from './data/agent-recap.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Summarize a block of unattended progress when the operator returns.",
  "Highlight what changed, what failed, and what still needs human attention."
]
const whenNotToUse = [
  "Do not duplicate a full activity feed.",
  "Do not collapse blocking failures into a feel-good summary."
]
const apiRows = [
  [
    "metrics",
    "Count of completed, blocked, and pending items."
  ],
  [
    "panels",
    "Summary cards, notable changes, and next actions."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through recap sections and next actions."
  ],
  [
    "Enter / Space",
    "Open the focused follow-up item."
  ]
]
const accessibility = [
  "Use visible labels, status text, and focus rings; do not rely on color alone.",
  "Keep interactive targets keyboard reachable in DOM order.",
  "Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset."
]
const motion = [
  "Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) via <code>useMarginExampleMotion</code> on <code>MarginAffectUiPattern</code>. Metric tiles, recap panels, and next-action rows participate; switching scope controls replays the stagger.",
  "Segmented filters use <code>var(--motion-duration)</code> color and border transitions from <code>margin-example-motion.css</code>. Under <code>prefers-reduced-motion: reduce</code>, entrances and tweens are instant while focus rings stay visible."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/agent-recap.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="An away-summary style recap for what agents changed while the operator was gone."
    preview-label="Away summary recap"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/agent-recap.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-agent-recap-structure"
    tabs-aria-label="Agent recap"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the agent recap example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginAgentRecapDemo />
  </MarginAffectUiDoc>
</template>
