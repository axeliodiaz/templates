<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginAgentLanesDemo from './MarginAgentLanesDemo.vue'
import definition from './data/agent-lanes.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Explain multi-agent work ownership over time.",
  "Show where a handoff, wait, or block happened in the mission timeline."
]
const whenNotToUse = [
  "Do not use it for single-step actions.",
  "Do not hide a blocked handoff inside generic status text."
]
const apiRows = [
  [
    "panels",
    "Lane ownership and timeline events by agent or role."
  ],
  [
    "metrics",
    "Active lanes and blocked waits."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through lane cards and timeline segments."
  ],
  [
    "Enter / Space",
    "Open details for the focused lane event."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/agent-lanes.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Lane-based mission timelines that show which agent owns each phase and where work is blocked."
    preview-label="Mission lanes"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/agent-lanes.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-agent-lanes-structure"
    tabs-aria-label="Agent lanes"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the agent lanes example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginAgentLanesDemo />
  </MarginAffectUiDoc>
</template>
