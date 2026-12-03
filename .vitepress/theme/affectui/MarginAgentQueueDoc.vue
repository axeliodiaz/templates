<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginAgentQueueDemo from './MarginAgentQueueDemo.vue'
import definition from './data/agent-queue.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Show which jobs are queued, running, or waiting for slots.",
  "Explain concurrency limits without forcing the user into logs or settings."
]
const whenNotToUse = [
  "Do not use it for full historical auditing.",
  "Do not mix queue order with project priorities unless that relationship is explicit."
]
const apiRows = [
  [
    "metrics",
    "Queued, running, and blocked counters."
  ],
  [
    "panels",
    "Lane rows for FIFO items and active worker slots."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through queue controls and lane cards."
  ],
  [
    "Enter / Space",
    "Activate the focused lane action or filter."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/agent-queue.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A queue surface for Maestro FIFO work plus visible Auto-Worker slots and concurrency."
    preview-label="FIFO queue and worker slots"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/agent-queue.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-agent-queue-structure"
    tabs-aria-label="Agent queue"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the agent queue example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginAgentQueueDemo />
  </MarginAffectUiDoc>
</template>
