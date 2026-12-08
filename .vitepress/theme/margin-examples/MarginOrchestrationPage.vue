<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import AgentOrchestration from '../agent-orchestration/AgentOrchestration.vue'
import orchestrationDef from '../agent-orchestration/orchestration.json'
import { ORCHESTRATION_SCHEMA } from '../margin-example-schemas.mjs'
</script>
<template>
  <MarginExampleTabs
    :definition="orchestrationDef"
    json-path=".vitepress/theme/agent-orchestration/orchestration.json"
    :schema-fields="ORCHESTRATION_SCHEMA"
    code-snippet='<AgentOrchestration theme="margin" />'
    tabs-aria-label="Agent orchestration"
  >
    <AgentOrchestration theme="margin" />
  </MarginExampleTabs>

  <h2 id="motion">Motion</h2>
  <p>
    Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise,
    <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Trace rows,
    <code>.orch-events</code> items, and usage bars participate via the shared
    <code>margin-example-motion</code> selectors. Timeline <code>.orch-bar</code> segments fill from zero over
    <code>380ms</code>. Tab panels crossfade when switching Trace, Tokens &amp; cost, and Events
    (<code>margin-example-motion.css</code>). Control buttons use <code>var(--motion-duration)</code> fills and a
    <code>1px</code> press scale. Under <code>prefers-reduced-motion: reduce</code>, entrances, bar fills, and tab
    fades are instant; the run graph keeps layout without zoom animation loops.
  </p>
</template>