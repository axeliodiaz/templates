<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginAutonomyDialDemo from './MarginAutonomyDialDemo.vue'
import definition from './data/autonomy-dial.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Let the operator control how much the system can do automatically.",
  "Make destructive vs non-destructive modes visible before execution starts."
]
const whenNotToUse = [
  "Do not hide autonomy mode inside a settings drawer.",
  "Do not allow live mode without explaining what it can trigger."
]
const apiRows = [
  [
    "controls",
    "Mode selector for Dry run, Assisted, or Live."
  ],
  [
    "metrics",
    "Coverage and guardrail counters per mode."
  ],
  [
    "panels",
    "Mode summary, allowed actions, and warnings."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move between autonomy options and warning panels."
  ],
  [
    "Enter / Space",
    "Select the focused autonomy mode."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/autonomy-dial.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A clear autonomy dial for dry-run, assisted, and live execution modes in PR Auto-Pilot."
    preview-label="PR Auto-Pilot autonomy"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/autonomy-dial.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-autonomy-dial-structure"
    tabs-aria-label="Autonomy dial"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the autonomy dial example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginAutonomyDialDemo />
  </MarginAffectUiDoc>
</template>
