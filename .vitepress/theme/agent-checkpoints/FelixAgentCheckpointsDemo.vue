<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import FelixAgentCheckpoints from './FelixAgentCheckpoints.vue'
import definition from './agent-checkpoints.json'
import { AGENT_CHECKPOINTS_SCHEMA } from '../margin-example-schemas.mjs'
</script>

<template>
  <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/agent-checkpoints/agent-checkpoints.json"
    :schema-fields="AGENT_CHECKPOINTS_SCHEMA" structure-id="mg-ac-structure" tabs-aria-label="Agent checkpoints example"
    code-snippet='<FelixAgentCheckpoints :definition="definition" @resume="handleResume" @retry="handleRetry" @handoff="handleHandoff" />'>
    <FelixGuidePreview label="Relay · Saved checkpoints and recovery actions">
      <FelixAgentCheckpoints />
    </FelixGuidePreview>
  </MarginExampleTabs>
</template>
