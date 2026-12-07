<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginConflictRadarDemo from './MarginConflictRadarDemo.vue'
import definition from './conflict-radar.json'
import { CONFLICT_RADAR_SCHEMA } from '../margin-example-schemas.mjs'
const usage = `<MarginConflictRadar :definition="definition" @select="showPair" @action="reviewRequest" />`
const installation = `import MarginConflictRadar from './conflict-radar/MarginConflictRadar.vue'
import definition from './conflict-radar/conflict-radar.json'
import './margin-conflict-radar.css'`
</script>
<template>
  <div class="mg-cr-doc">
    <p>A Relay conflict radar for merge pressure, stale worktrees, and competing changes early.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/conflict-radar/conflict-radar.json" :schema-fields="CONFLICT_RADAR_SCHEMA" :code-snippet="usage" structure-id="mg-cr-structure" tabs-aria-label="Conflict radar">
      <MarginGuidePreview label="Relay · Synthetic merge pressure"><MarginConflictRadarDemo /></MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <p>Spot PR or worktree drift, shared files, and competing changes before submit. Use the selected pair to coordinate ownership and review a recovery path.</p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>Do not use shared file counts as proof of a conflict or a clean merge. This snapshot cannot replace Git merge checks or current remote evidence.</p>
    <h2 id="installation">Installation</h2>
    <p>Import MarginConflictRadar.vue, its conflict-radar.json fixture, and margin-conflict-radar.css inside a Margin token surface. The component defaults to the included fixture.</p>
    <PrlCopyBlock label="Installation" :code="installation" />
    <h2 id="usage">Usage</h2>
    <p>Search branches, worktrees, or file paths; combine pressure and stale filters. Select a competing pair to inspect evidence and request diff or recovery review. This demo performs no Git operations.</p>
    <PrlCopyBlock label="Usage" :code="usage" />
    <h2 id="api-reference">API reference</h2>
    <p>definition is an object defaulting to conflict-radar.json. radar contains repository, baseBranch, snapshot, staleAfterHours, and pairs. Each pair requires unique id, risk (high/watch/low), branch, competingBranch, owner, worktree, behind (commits), ageHours (hours since sync), summary, files [{ path, detail }], and recovery. Empty pairs are supported. A pair is stale when ageHours ≥ staleAfterHours. select emits { pairId } on explicit selection. action emits { action: inspect|recover, pairId, branch, baseBranch, files: string[] }. Filter-driven fallback selection emits no event; definition replacement reconciles the current selection. Inputs are never mutated.</p>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab follows search, pressure select, stale checkbox, branch buttons, then recovery actions. Enter / Space activates native buttons and checkbox; arrow keys operate the native select. No global shortcuts are installed.</p>
    <h2 id="accessibility">Accessibility</h2>
    <p>Visible labels name search and filters. Native buttons expose selection with aria-pressed. Text pressure labels and Stale copy supplement color. Result count and action feedback use role="status". Focus uses a 2px #6389ea outline with a 3px offset. The shared-file list remains readable without a chart.</p>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Below 860px the branch rail and details stack. Below 560px controls and actions fill the available width. Long branch names and file paths wrap without horizontal scrolling.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Keep JSON, schema, component API, and agent instructions aligned. Use deterministic synthetic Relay evidence. Never infer confirmed conflicts from shared paths or make recovery buttons execute a rebase silently. A host must fetch fresh evidence and handle action requests.</p>
  </div>
</template>
