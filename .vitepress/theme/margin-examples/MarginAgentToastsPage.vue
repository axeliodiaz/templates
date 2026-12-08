<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import AgentToasts from '../agent-toasts/AgentToasts.vue'
import toastDef from '../agent-toasts/agent-toasts.json'
import { TOAST_SCHEMA } from '../margin-example-schemas.mjs'
</script>
<template>
  <MarginExampleTabs
    :definition="toastDef"
    json-path=".vitepress/theme/agent-toasts/agent-toasts.json"
    :schema-fields="TOAST_SCHEMA"
    code-snippet='<AgentToasts theme="margin" />'
    tabs-aria-label="Agent toasts"
  >
    <AgentToasts theme="margin" />
  </MarginExampleTabs>

  <h2 id="motion">Motion</h2>
  <p>
  Shared preview entrance (<code>320ms</code>, <code>8px</code> rise,
  <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) includes the
    <code>.atoast</code> toolbar and stage. <code>toast.motion.ts</code> handles each toast:
    enter (<code>340ms</code>, opacity, <code>12px</code> rise, slight scale) and exit
    (<code>220ms</code>, slide <code>48px</code> right). Stack compaction uses
    <code>280ms</code> shifts; dismiss swipe <code>240ms</code>. New toasts respect a
    <code>400ms</code> arm guard so Play sequence does not overlap exits. Margin theme maps to the
    <code>default</code> profile. Under <code>prefers-reduced-motion: reduce</code> (or the demo toggle),
    entrances and exits snap; auto-hide timers still run.
  </p>
</template>