<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import FelixAgentActivityLogDemo from './FelixAgentActivityLogDemo.vue'
import FelixAgentActivityLog from './FelixAgentActivityLog.vue'
import FelixAgentActivityLogQuestionDemo from './FelixAgentActivityLogQuestionDemo.vue'
import definition from './agent-activity-log.json'
import groupedDef from './agent-activity-log-grouped.json'
import threadsDef from './agent-activity-log-threads.json'
import { AGENT_ACTIVITY_LOG_SCHEMA } from '../margin-example-schemas.mjs'

const usageSnippet = `<FelixAgentActivityLog
  :entries="entries"
  :agents="agents"
  task="Pricing launch brief"
  @answer="(entry, choice) => recordAnswer(entry.id, choice)"
/>`
</script>

<template>
  <MarginExampleTabs
    :definition="definition"
    json-path=".vitepress/theme/agent-activity-log/agent-activity-log.json"
    :schema-fields="AGENT_ACTIVITY_LOG_SCHEMA"
    :code-snippet="usageSnippet"
    structure-id="fx-aal-structure"
    tabs-aria-label="Agent Activity Log"
  >
    <FelixGuidePreview label="Pricing launch · autoplay run">
      <FelixAgentActivityLogDemo />
    </FelixGuidePreview>
  </MarginExampleTabs>

  <h3 id="example-question">A question in the log</h3>
  <FelixGuidePreview label="Approve or defer in the log">
    <FelixAgentActivityLogQuestionDemo />
  </FelixGuidePreview>

  <h3 id="example-grouped">Grouped by day</h3>
  <FelixGuidePreview label="Group headings">
    <FelixAgentActivityLog
      :title="groupedDef.title"
      :task="groupedDef.task"
      :agents="groupedDef.agents"
      :entries="groupedDef.entries"
    />
  </FelixGuidePreview>

  <h3 id="example-threads">Sub-agent lanes</h3>
  <FelixGuidePreview label="Fork, partial merge, open lane">
    <FelixAgentActivityLog
      :title="threadsDef.title"
      :task="threadsDef.task"
      :agents="threadsDef.agents"
      :entries="threadsDef.entries"
    />
  </FelixGuidePreview>
</template>