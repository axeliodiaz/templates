<script setup>
import MarginPrLifecycleExampleTabs from './MarginPrLifecycleExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import MarginPrLifecycleStateGallery from './MarginPrLifecycleStateGallery.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'

const installSnippet = `import FelixPrLifecycle from './pr-lifecycle/FelixPrLifecycle.vue'
import './felix-pr-lifecycle.css'

<FelixPrLifecycle :motion="true" :autoplay="true" />`
</script>

<template>
  <div class="felix-prl-doc">
    <p>
      Track a pull request from draft through checks, review, optional comment resolution, approvals,
      merge readiness, and merged. Synthetic data for PR #491 continues the Squash force-push storyline.
    </p>

    <h2 id="preview-code">Preview / Code</h2>
    <MarginPrLifecycleExampleTabs />

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Teaching the PR phase model: draft → checks → review loops → approvals → merge.</li>
      <li>Showing fix-and-push arcs, review/resolution loops, and merge readiness in a single Margin card with autoplay.</li>
      <li>Static storytelling with <code>state=</code> presets and optional <code>open</code> phase id for galleries.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Git history squash/push mechanics — use <a href="/felix/squash-force-push">Squash → force push</a> for commit rewrite UI.</li>
      <li>Live CI/log tailing — event timing here is scripted, not connected to GitHub.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <PrlCopyBlock label="Install PR lifecycle" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>
      Live card: <code>&lt;FelixPrLifecycle :motion="true" :autoplay="true" /&gt;</code>. Static:
      <code>state</code> selects loading/empty/draft/checks/review/blocked/ready/merged/error/closed frames;
      <code>open</code> forces a phase panel open; <code>deepLink</code> updates the URL hash when panels open (optional).
      User interaction pauses autoplay (<code>onCardInteract</code>).
    </p>

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr><td><code>motion</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Phase transitions and loop animations.</td></tr>
        <tr><td><code>autoplay</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Scripted ~18 step timeline until paused.</td></tr>
        <tr><td><code>state</code></td><td><code>string</code></td><td><code>''</code></td><td>Static lifecycle preset id.</td></tr>
        <tr><td><code>open</code></td><td><code>string</code></td><td><code>''</code></td><td>Initially expanded phase node id.</td></tr>
        <tr><td><code>deepLink</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Syncs open phase to <code>location</code> hash when true.</td></tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: phase nodes, panel actions, play/pause, and copy controls.</li>
      <li><kbd>Enter</kbd> / <kbd>Space</kbd> on phase nodes: toggles detail panel (<code>aria-expanded</code>).</li>
      <li><kbd>Escape</kbd> with open panel: closes panel and restores focus to the phase button.</li>
      <li><kbd>Home</kbd> / <kbd>End</kbd>: first/last phase in track order.</li>
      <li>Horizontal layout: <kbd>ArrowLeft</kbd> / <kbd>ArrowRight</kbd> move between phases; special down/up jumps between review and resolve nodes.</li>
      <li>Stacked layout: <kbd>ArrowUp</kbd> / <kbd>ArrowDown</kbd> navigate phases vertically.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Main card is a <code>section</code> with titled heading and <code>aria-busy</code> while loading.</li>
      <li>Phase track is an ordered list with <code>aria-label</code> from <code>LIFECYCLE_DEF.ui.trackAriaLabel</code>.</li>
      <li>Nodes expose <code>aria-expanded</code>, <code>aria-controls</code>, and <code>aria-current</code> for the active phase.</li>
      <li>Decorative loop arcs and legend entries are <code>aria-hidden</code>; status chips pair icon + text.</li>
      <li><code>role="status" aria-live="polite"</code> (<code>.sr</code>) announces phase changes.</li>
    </ul>

    <h2 id="reference-states">Reference states</h2>
    <p>Full cards (720px max) — loading, empty, draft, checks, review loops, blocked approvals, ready, merged, error, and closed.</p>
    <FelixGuidePreview label="State gallery">
      <MarginPrLifecycleStateGallery />
    </FelixGuidePreview>

    <h2 id="motion-timing">Motion &amp; timing</h2>
    <table>
      <thead>
        <tr><th>Event</th><th>Duration</th><th>Notes</th></tr>
      </thead>
      <tbody>
        <tr><td>Phase advance</td><td>≈650 ms</td><td>Connector 360 ms ease-io; next phase at 80%</td></tr>
        <tr><td>Fix &amp; push</td><td>≈1.7 s</td><td>Arc 520 ms; arc fades to history 400 ms</td></tr>
        <tr><td>Review ⇄ Resolve</td><td>≈3.3 s</td><td>Threads every 350 ms</td></tr>
        <tr><td>Autoplay</td><td>≈18 steps</td><td>Pause on interaction or hidden tab</td></tr>
      </tbody>
    </table>
    <p>
      Shared preview entrance stagger (<code>320ms</code>, <code>8px</code> rise) applies via
      <code>useMarginExampleMotion</code>. Under <code>prefers-reduced-motion: reduce</code>, autoplay steps still advance
      but arcs and connectors snap without animation.
    </p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>
      <code>layoutStacked</code> switches the phase track to vertical below the container breakpoint (~720px). Panels expand
      below nodes; horizontal overflow is avoided at <code>375px</code>.
    </p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep PR #491 metadata, phase ids, and <code>LIFECYCLE_DEF</code> aligned with squash storyline docs.</li>
      <li>Preserve keyboard track order (<code>NODE_ORDER</code>) when editing templates.</li>
      <li>Do not claim live GitHub status — fixtures are synthetic.</li>
    </ul>
  </div>
</template>