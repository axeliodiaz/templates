<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import MarginAgentCheckpoints from './MarginAgentCheckpoints.vue'
import definition from './agent-checkpoints.json'
import { AGENT_CHECKPOINTS_SCHEMA } from '../margin-example-schemas.mjs'
</script>

<template>
  <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/agent-checkpoints/agent-checkpoints.json"
    :schema-fields="AGENT_CHECKPOINTS_SCHEMA" structure-id="mg-ac-structure" tabs-aria-label="Agent checkpoints example"
    code-snippet='<MarginAgentCheckpoints :definition="definition" @resume="handleResume" @retry="handleRetry" @handoff="handleHandoff" />'>
    <MarginGuidePreview label="Relay · Saved checkpoints and recovery actions">
      <MarginAgentCheckpoints />
    </MarginGuidePreview>
  </MarginExampleTabs>
</template>
