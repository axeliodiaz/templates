<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginAgentSteeringDemo from './MarginAgentSteeringDemo.vue'
import definition from './data/agent-steering.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Expose mid-run adjustments like pause, resume, or redirect.",
  "Keep long-running automation under operator supervision."
]
const whenNotToUse = [
  "Do not use it for configuration that belongs in settings.",
  "Do not make steering controls ambiguous or hidden behind menus."
]
const apiRows = [
  [
    "controls",
    "Run steering modes such as Observe, Guide, or Pause."
  ],
  [
    "panels",
    "Run state and available steering actions."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move between steering modes and action buttons."
  ],
  [
    "Enter / Space",
    "Apply the focused steering mode or action."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/agent-steering.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Run controls that let the operator steer, pause, or redirect active agent work without losing context."
    preview-label="Run steering and controls"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/agent-steering.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-agent-steering-structure"
    tabs-aria-label="Agent steering"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the agent steering example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginAgentSteeringDemo />
  </MarginAffectUiDoc>
</template>
