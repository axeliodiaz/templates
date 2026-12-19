<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import FelixSquashStateGallery from '../squash-force-push/FelixSquashStateGallery.vue'
import { SQUASH_DEF } from '../squash-force-push/squash-definition.mjs'
import { GIT_GRAPH_SCHEMA } from '../margin-example-schemas.mjs'
</script>
<template>
  <MarginExampleTabs
    :definition="SQUASH_DEF"
    json-path=".vitepress/theme/squash-force-push/squash-force-push.json"
    :schema-fields="GIT_GRAPH_SCHEMA"
    code-snippet='<FelixSquashForcePush state="squashed" :motion="true" :autoplay="false" />'
    tabs-aria-label="Squash reference frames"
  >
    <FelixGuidePreview label="State gallery">
      <FelixSquashStateGallery />
    </FelixGuidePreview>
  </MarginExampleTabs>

  <h2 id="motion">Motion &amp; timing</h2>
  <ul>
    <li>
      Shared preview entrance (<code>320ms</code>, <code>8px</code> rise,
      <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) runs on each gallery card frame on
      mount. Reference states keep <code>:autoplay="false"</code> so the git graph does not cycle; internal squash
      timelines stay off for static <code>state=</code> presets (<code>mg-squash--motion-off</code>).
    </li>
    <li>
      Live composed demo (parent page) still autoplays: 2s load → expanded → squash → PR checks. Autoplay timing
      and <code>--mg-squash-motion</code> respect <code>prefers-reduced-motion: reduce</code>.
    </li>
  </ul>
</template>