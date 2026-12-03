<script setup>
import MarginAffectUiDoc from './MarginAffectUiDoc.vue'
import MarginAgentLedgerDemo from './MarginAgentLedgerDemo.vue'
import definition from './data/agent-ledger.json'
import { AFFECT_UI_PATTERN_SCHEMA } from '../margin-example-schemas.mjs'

const whenToUse = [
  "Audit what agents cost over time.",
  "Compare high-cost runs with their outcomes or owners."
]
const whenNotToUse = [
  "Do not hide unit labels or cost sources.",
  "Do not turn a ledger into a chart without preserving exact values."
]
const apiRows = [
  [
    "panels",
    "Ledger rows and cost summary views."
  ],
  [
    "metrics",
    "Total cost, average per run, and highest outlier."
  ]
]
const keyboardRows = [
  [
    "Tab / Shift+Tab",
    "Move through ledger filters and rows."
  ],
  [
    "Enter / Space",
    "Open the focused run for detail."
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
const installSnippet = "import definition from '../.vitepress/theme/affectui/data/agent-ledger.json'\nimport MarginAffectUiPattern from '../.vitepress/theme/affectui/MarginAffectUiPattern.vue'\n\n<MarginAffectUiPattern :definition=\"definition\" />"
const usageSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
const codeSnippet = "<MarginAffectUiPattern :definition=\"definition\" />"
</script>

<template>
  <MarginAffectUiDoc
    intro="A ledger view for per-run agent cost, tokens, and ownership."
    preview-label="Run ledger"
    :definition="definition"
    json-path=".vitepress/theme/affectui/data/agent-ledger.json"
    :schema-fields="AFFECT_UI_PATTERN_SCHEMA"
    :code-snippet="codeSnippet"
    structure-id="mg-au-agent-ledger-structure"
    tabs-aria-label="Agent ledger"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    install-label="Install the agent ledger example"
    :when-to-use="whenToUse"
    :when-not-to-use="whenNotToUse"
    :api-rows="apiRows"
    :keyboard-rows="keyboardRows"
    :accessibility="accessibility"
    :motion="motion"
    :responsive="responsive"
    :ai-notes="aiNotes"
  >
    <MarginAgentLedgerDemo />
  </MarginAffectUiDoc>
</template>
