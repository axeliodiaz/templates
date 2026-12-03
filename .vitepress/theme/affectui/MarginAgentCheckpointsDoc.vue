<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginAgentCheckpointsDemo from './MarginAgentCheckpointsDemo.vue'
import definition from './data/agent-checkpoints.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Persist meaningful mid-run checkpoints for long tasks.",
  "Make resume and handoff states obvious."
]
const whenNotToUse = [
  "Do not checkpoint trivial actions.",
  "Do not hide whether a checkpoint is safe to resume from."
]
const apiRows = [
  [
    "panels",
    "Checkpoint cards and resume metadata."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through checkpoint cards and actions."
  ],
  [
    "Enter / Space",
    "Resume or inspect the focused checkpoint."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/agent-checkpoints.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Checkpoint cards for long-running tasks that can be resumed, retried, or handed over cleanly."
    preview-label="Long-running checkpoints"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/agent-checkpoints.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-agent-checkpoints-structure"
    tabs-aria-label="Agent checkpoints"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the agent checkpoints example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginAgentCheckpointsDemo />
  </MarginAffectUiDoc>
</template>
