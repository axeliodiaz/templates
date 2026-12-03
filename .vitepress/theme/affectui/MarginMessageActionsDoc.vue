<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginMessageActionsDemo from './MarginMessageActionsDemo.vue'
import definition from './data/message-actions.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Expose next-step actions directly on useful messages or code blocks.",
  "Reduce copy/paste friction in operator chat surfaces."
]
const whenNotToUse = [
  "Do not overload every message with high-noise actions.",
  "Do not make actions destructive without context or confirmation."
]
const apiRows = [
  [
    "panels",
    "Message action rows and code-block affordances."
  ],
  [
    "footerNote",
    "Guidance on when to surface the action bar."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through actions in message order."
  ],
  [
    "Enter / Space",
    "Run the focused action."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/message-actions.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="Message-level actions plus code-block polish for copying, expanding, and operating on assistant output."
    preview-label="Chat actions and code polish"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/message-actions.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-message-actions-structure"
    tabs-aria-label="Message actions"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the message actions example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginMessageActionsDemo />
  </MarginAffectUiDoc>
</template>
