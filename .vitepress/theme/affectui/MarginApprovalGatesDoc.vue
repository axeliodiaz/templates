<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginApprovalGatesDemo from './MarginApprovalGatesDemo.vue'
import definition from './data/approval-gates.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Pause automation until a human chooses approve, reject, or ask for changes.",
  "Make decision context visible without forcing a full detail page."
]
const whenNotToUse = [
  "Do not use it for informational notices.",
  "Do not hide the consequence of each choice."
]
const apiRows = [
  [
    "panels",
    "Decision rows and approval card details."
  ],
  [
    "footerNote",
    "Rules for when a human decision is required."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move between decision rows and actions."
  ],
  [
    "Enter / Space",
    "Approve, reject, or open details for the focused card."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/approval-gates.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Approval cards and decision inbox patterns for human sign-off before risky Relay actions."
    preview-label="Decision inbox"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/approval-gates.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-approval-gates-structure"
    tabs-aria-label="Approval gates"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the approval gates example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginApprovalGatesDemo />
  </MarginAffectUiDoc>
</template>
