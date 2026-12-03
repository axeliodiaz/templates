<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginAgentFindingsDemo from './MarginAgentFindingsDemo.vue'
import definition from './data/agent-findings.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Show likely bugs, risks, or missing tests before human review.",
  "Cluster findings by severity and actionability."
]
const whenNotToUse = [
  "Do not pass off low-confidence speculation as a blocking bug.",
  "Do not bury missing-test risk under cosmetic notes."
]
const apiRows = [
  [
    "panels",
    "Findings list, severity clusters, and suggested next patches."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through findings and suggested actions."
  ],
  [
    "Enter / Space",
    "Open the focused finding or patch suggestion."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/agent-findings.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A pre-review findings pattern for surfacing likely issues before a human reviewer opens the diff."
    preview-label="Pre-review findings"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/agent-findings.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-agent-findings-structure"
    tabs-aria-label="Agent findings"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the agent findings example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginAgentFindingsDemo />
  </MarginAffectUiDoc>
</template>
