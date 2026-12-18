<script setup lang="ts">
import MarginExampleTabs from './MarginExampleTabs.vue'
import FelixGuidePreview from './agent-flame-graph/FelixGuidePreview.vue'
import FelixSquashForcePushDemo from './squash-force-push/FelixSquashForcePushDemo.vue'
import MarginSquashChecksSubmodule from './squash-force-push/MarginSquashChecksSubmodule.vue'
import MarginSquashStateGallery from './squash-force-push/MarginSquashStateGallery.vue'
import PrlCopyBlock from './pr-lifecycle/PrlCopyBlock.vue'
import { SQUASH_DEF } from './squash-force-push/squash-definition.mjs'
import { GIT_GRAPH_SCHEMA } from './margin-example-schemas.mjs'

const installSnippet = `import FelixSquashForcePush from './squash-force-push/FelixSquashForcePush.vue'
import './felix-squash-force-push.css'

<FelixSquashForcePush :motion="true" :autoplay="true" />`
</script>

<template>
  <div class="felix-squash-doc">
    <p>
      The composed card <strong>autoplays</strong> below; reference frames use
      <code>state="loading" | "expanded" | "rebasing" | "squashed" | "pushing" | "pr-running" | "pr-passed"</code>
      on the same <code>FelixSquashForcePush</code> component.
    </p>

    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="SQUASH_DEF"
      json-path=".vitepress/theme/squash-force-push/squash-force-push.json"
      :schema-fields="GIT_GRAPH_SCHEMA"
      code-snippet='<FelixSquashForcePush :motion="true" :autoplay="true" />'
      tabs-aria-label="Squash force push"
    >
      <FelixGuidePreview label="Composed card (autoplay)">
        <FelixSquashForcePushDemo />
      </FelixGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Walking through agent-generated commits on a feature branch before squashing and force-pushing to update a pull request.</li>
      <li>Showing CI check status expansion on the synthetic PR header after push.</li>
      <li>Static storytelling frames for docs/QA via the <code>state</code> prop.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Full PR review/merge lifecycle narrative — use <a href="/felix/pr-lifecycle">PR lifecycle</a>.</li>
      <li>Real git operations — no repository is mutated; buttons are illustrative.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <PrlCopyBlock label="Install squash → force push" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>
      Autoplay demo cycles load → expand → squash → hold → PR checks. Toggle motion/autoplay in the demo toolbar. Static
      frames set <code>state</code> and optional <code>pushProgress</code> (0–1) or <code>checksExpanded</code> for the six
      check rows. Click the PR status control to expand/collapse checks in interactive mode.
    </p>

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr><td><code>motion</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Enables timeline animations.</td></tr>
        <tr><td><code>autoplay</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Runs scripted squash/push flow.</td></tr>
        <tr><td><code>state</code></td><td><code>string</code></td><td><code>''</code></td><td>Static frame id (see intro).</td></tr>
        <tr><td><code>pushProgress</code></td><td><code>number</code></td><td><code>0</code></td><td>Force-push progress for static <code>pushing</code> frame.</td></tr>
        <tr><td><code>checksExpanded</code></td><td><code>boolean | null</code></td><td><code>null</code></td><td>Forces checks list open/closed in static frames.</td></tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: squash/hold/push actions, PR status toggle, and check rows when expanded.</li>
      <li><kbd>Enter</kbd> / <kbd>Space</kbd>: activates focused buttons including PR header status (<code>aria-expanded</code> / <code>aria-controls</code>).</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Commit history renders as <code>role="list"</code> with <code>aria-label="Commit history"</code> when visible.</li>
      <li>PR checks header is a keyboard-accessible button controlling <code>SqChecksPanel</code> via <code>aria-controls</code>.</li>
      <li>Status text is written out; motion respects <code>--mg-squash-motion: 0</code> under reduced motion.</li>
    </ul>

    <h2 id="reference-frames">Reference frames</h2>
    <p>
      Full white cards (~580px) on a light gray stage — one column until the viewport is at least
      1240px (then two columns), full width with ellipsized messages at 390px.
    </p>
    <FelixGuidePreview label="State gallery">
      <MarginSquashStateGallery />
    </FelixGuidePreview>

    <h2 id="sub-modules">Sub-modules</h2>
    <MarginSquashChecksSubmodule />

    <h2 id="motion-timing">Motion &amp; timing</h2>
    <ul>
      <li>
        Autoplay: 2s load → expanded → squash → 2s hold → purple PR + checks (click status to
        expand the six check rows).
      </li>
      <li>Static frames: <code>:motion="false" :autoplay="false"</code>.</li>
      <li><code>--mg-squash-motion: 0</code> respects reduced motion.</li>
    </ul>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>
      State gallery uses one column until <code>1240px</code> (two columns). Cards stay ~580px max width with ellipsized commit
      messages at <code>390px</code> without page overflow.
    </p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep <code>GIT_GRAPH_SCHEMA</code> and <code>squash-force-push.json</code> aligned with commit rows and PR metadata.</li>
      <li>Preserve submodule copy in <code>MarginSquashChecksSubmodule.vue</code> for check panel anatomy.</li>
      <li>Never perform real force-push or CI calls from docs previews.</li>
    </ul>
  </div>
</template>