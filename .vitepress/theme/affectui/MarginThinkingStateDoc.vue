<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginThinkingStateDemo from './MarginThinkingStateDemo.vue'
import definition from './data/thinking-state.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Show long-lived agent work that benefits from operator trust.",
  "Explain what the system is checking before it takes a risky action."
]
const whenNotToUse = [
  "Do not use it for instant tasks that finish in under a second.",
  "Do not expose hidden chain-of-thought or sensitive raw reasoning."
]
const apiRows = [
  [
    "meta",
    "Current run title, status, and high-level context."
  ],
  [
    "metrics",
    "Progress, confidence, and risk counters."
  ],
  [
    "panels",
    "Visible hypotheses, checks, and next-step panels."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move across state toggles and visible sections."
  ],
  [
    "Enter / Space",
    "Switch visible mode or confirm the focused state pill."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/thinking-state.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A premium thinking-state surface for long-running agent work with visible hypotheses, progress, and risk."
    preview-label="Pro-level thinking panel"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/thinking-state.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-thinking-state-structure"
    tabs-aria-label="Thinking state"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the thinking state example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginThinkingStateDemo />
  </MarginAffectUiDoc>
</template>
