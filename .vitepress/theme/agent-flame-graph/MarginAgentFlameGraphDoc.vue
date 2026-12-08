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

    <h2 id="motion">Motion</h2>
    <p>
      Shared entrance stagger (<code>320ms</code>, <code>8px</code> rise,
      <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) runs on
      <code>.mg-fg__bar</code> and mobile rows when the preview mounts. The live run pill exposes a
      <code>mg-fg__live-dot</code> pulse (<code>2.2s</code> ease-in-out) while <code>motion</code> is
      <code>true</code> and the root is not <code>mg-fg--motion-off</code>. Pass <code>:motion="false"</code> or
      honor <code>prefers-reduced-motion: reduce</code> to disable the pulse and rely on instant span
      highlights. Mode and filter changes use short (<code>~140ms</code>) opacity and border transitions on bars
      and rows; no autoplay timeline scrubbing.
    </p>
  </div>
</template>
