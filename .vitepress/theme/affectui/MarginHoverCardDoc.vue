<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginHoverCardDemo from './MarginHoverCardDemo.vue'
import definition from './data/hover-card.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Provide quick PR context from a compact chip or link.",
  "Help operators disambiguate several related PRs before opening one."
]
const whenNotToUse = [
  "Do not place critical actions inside hover-only surfaces.",
  "Do not use it as the only way to read important status."
]
const apiRows = [
  [
    "panels",
    "Anchor chip rows and the expanded hover-card preview."
  ],
  [
    "footerNote",
    "Guidance for fallback on touch and keyboard use."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move focus to the anchor chip."
  ],
  [
    "Enter / Space",
    "Open the same details in the primary surface when hover is unavailable."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/hover-card.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A hover-card pattern for PR chips that previews context before the user commits to navigation."
    preview-label="PR chip preview"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/hover-card.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-hover-card-structure"
    tabs-aria-label="Hover card"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the hover card example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginHoverCardDemo />
  </MarginAffectUiDoc>
</template>
