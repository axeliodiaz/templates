<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginAgentObservabilityDemo from './MarginAgentObservabilityDemo.vue'
import definition from './data/agent-observability.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Break down a run into meaningful timing and cost slices.",
  "Help operators spot the slowest or most expensive phase."
]
const whenNotToUse = [
  "Do not use a waterfall if exact ordering is irrelevant.",
  "Do not compress multiple units into a single unlabeled bar."
]
const apiRows = [
  [
    "metrics",
    "Totals for time, tokens, and cost."
  ],
  [
    "panels",
    "Time-split and cost-split panels for one run."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move between summary cards and waterfall panels."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/agent-observability.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Time split, trace waterfall, and cost waterfall patterns for understanding where agent runs spend time and money."
    preview-label="Trace and cost waterfalls"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/agent-observability.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-agent-observability-structure"
    tabs-aria-label="Agent observability"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the agent observability example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginAgentObservabilityDemo />
  </MarginAffectUiDoc>
</template>
