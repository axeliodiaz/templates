<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import MarginAgentActivityLogDemo from './MarginAgentActivityLogDemo.vue'
import MarginAgentActivityLog from './MarginAgentActivityLog.vue'
import MarginAgentActivityLogQuestionDemo from './MarginAgentActivityLogQuestionDemo.vue'
import definition from './agent-activity-log.json'
import groupedDef from './agent-activity-log-grouped.json'
import threadsDef from './agent-activity-log-threads.json'
import { AGENT_ACTIVITY_LOG_SCHEMA } from '../margin-example-schemas.mjs'

const usageSnippet = `<MarginAgentActivityLog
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
    structure-id="mg-aal-structure"
    tabs-aria-label="Agent Activity Log"
  >
    <MarginGuidePreview label="Pricing launch · autoplay run">
      <MarginAgentActivityLogDemo />
    </MarginGuidePreview>
  </MarginExampleTabs>

  <h3 id="example-question">A question in the log</h3>
  <MarginGuidePreview label="Approve or defer in the log">
    <div class="lab b2-bs6 b2-margin" data-tpl="margin">
      <MarginAgentActivityLogQuestionDemo />
    </div>
  </MarginGuidePreview>

  <h3 id="example-grouped">Grouped by day</h3>
  <MarginGuidePreview label="Group headings">
    <div class="lab b2-bs6 b2-margin" data-tpl="margin">
      <MarginAgentActivityLog
        :title="groupedDef.title"
        :task="groupedDef.task"
        :agents="groupedDef.agents"
        :entries="groupedDef.entries"
      />
    </div>
  </MarginGuidePreview>

  <h3 id="example-threads">Sub-agent lanes</h3>
  <MarginGuidePreview label="Fork, partial merge, open lane">
    <div class="lab b2-bs6 b2-margin" data-tpl="margin">
      <MarginAgentActivityLog
        :title="threadsDef.title"
        :task="threadsDef.task"
        :agents="threadsDef.agents"
        :entries="threadsDef.entries"
      />
    </div>
  </MarginGuidePreview>
</template>