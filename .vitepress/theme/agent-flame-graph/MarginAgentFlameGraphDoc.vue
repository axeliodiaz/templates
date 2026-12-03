<script setup lang="ts">
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import MarginAgentFlameGraphDemo from './MarginAgentFlameGraphDemo.vue'
import { FLAME_GRAPH_DEF } from './flame-graph-data.mjs'
import { FLAME_GRAPH_SCHEMA } from '../margin-example-schemas.mjs'
</script>

<template>
  <div class="mg-fg-doc">
    <p>
      Hierarchical execution trace of a single multi-agent run. Switch between Time, Tokens, and
      Cost, filter spans by name or kind, and inspect individual blocks. On mobile viewports, the
      trace adapts into an indented hierarchy with proportional bars and a span details sheet.
      Synthetic data only.
    </p>

    <MarginExampleTabs
      :definition="FLAME_GRAPH_DEF"
      json-path=".vitepress/theme/agent-flame-graph/flame-graph.json"
      :schema-fields="FLAME_GRAPH_SCHEMA"
      code-snippet="<MarginAgentFlameGraph />"
      structure-id="mg-fg-structure"
      tabs-aria-label="Agent Flame Graph"
    >
      <MarginGuidePreview label="Ship v2.4 · live multi-agent run">
        <MarginAgentFlameGraphDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>
  </div>
</template>
