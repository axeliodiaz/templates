<script setup lang="ts">
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import MarginAgentRouterDemo from './MarginAgentRouterDemo.vue'
import MarginAgentRouterStateGallery from './MarginAgentRouterStateGallery.vue'
import { ROUTER_DEF } from './router-data.mjs'
import { ROUTER_SCHEMA } from '../margin-example-schemas.mjs'
</script>

<template>
  <div class="margin-ar-doc">
    <p>
      Incoming work is classified, confidence is shown, and cases route to Billing, Tech support, Sales,
      or a human. Synthetic data only.
    </p>
    <MarginExampleTabs
      :definition="ROUTER_DEF"
      json-path=".vitepress/theme/agent-router/router.json"
      :schema-fields="ROUTER_SCHEMA"
      code-snippet='<MarginAgentRouter :motion="true" :autoplay="true" />'
      tabs-aria-label="Agent router"
    >
      <MarginGuidePreview label="Live router (autoplay)">
        <MarginAgentRouterDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="reference-states">Reference states</h2>
    <p>Full cards (~600px) — empty, loading, error, routing, routed, and escalated.</p>
    <MarginGuidePreview label="State gallery">
      <MarginAgentRouterStateGallery />
    </MarginGuidePreview>

    <h2 id="motion">Motion</h2>
    <p>
      Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise,
      <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) through
      <code>useMarginExampleMotion</code> on the router card. Autoplay scenarios animate intake → routing →
      routed: confidence steps over <code>12</code> frames, a routing beam (<code>0.9s</code>), and lane pulse
      highlights on the matched queue (<code>0.8s</code>). Loading skeleton lines shimmer while intake is pending.
      Static reference frames use <code>state=</code> presets with <code>:motion="false"</code> or
      <code>mg-ar--motion-off</code>, which sets <code>--mg-ar-motion: 0</code> and disables beam, pulse, and
      enter keyframes. Under <code>prefers-reduced-motion: reduce</code>, flow timings collapse to
      <code>60ms</code> steps and CSS motion tokens read as zero.
    </p>
  </div>
</template>