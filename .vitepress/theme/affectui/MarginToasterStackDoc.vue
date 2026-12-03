<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginToasterStackDemo from './MarginToasterStackDemo.vue'
import definition from './data/toaster-stack.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Report short-lived async work like branch sync, tests, or auto-complete actions.",
  "Surface retry paths without forcing a modal."
]
const whenNotToUse = [
  "Do not use toast stacks for durable task state or approvals.",
  "Do not stack endless informational toasts that never resolve or dismiss."
]
const apiRows = [
  [
    "metrics",
    "Summary counts for active and queued notifications."
  ],
  [
    "panels",
    "Pending, success, and failure toast rows plus action guidance."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through visible toasts and actions."
  ],
  [
    "Enter / Space",
    "Activate the focused toast action."
  ],
  [
    "Escape",
    "Dismiss the focused non-blocking toast."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/toaster-stack.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Promise-aware toast stacks that show pending, success, and retryable failure states for Relay actions."
    preview-label="Promise toasts"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/toaster-stack.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-toaster-stack-structure"
    tabs-aria-label="Toaster stack"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the toaster stack example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginToasterStackDemo />
  </MarginAffectUiDoc>
</template>
