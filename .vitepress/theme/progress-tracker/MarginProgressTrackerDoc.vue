<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginProgressTrackerDemo from './MarginProgressTrackerDemo.vue'
import definition from './progress-tracker.json'
import { PROGRESS_TRACKER_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import MarginProgressTracker from './progress-tracker/MarginProgressTracker.vue'
import definition from './progress-tracker/progress-tracker.json'
import './margin-progress-tracker.css'

<MarginProgressTracker :definition="definition" />`
const usageSnippet = `<MarginProgressTracker
  :definition="definition"
  @check="({ source, checks }) => recordDemoCheck(source, checks)"
  @complete="({ environmentId, readyCount }) => showReadiness(environmentId, readyCount)"
  @reset="({ environmentId }) => clearDemoHistory(environmentId)"
/>`
const apiRows = [
  ['definition', 'Object; defaults to progress-tracker.json. Contains type: progress-tracker and environment.'],
  ['theme', 'String; defaults to margin. Exposed as data-theme; load the CSS within a Margin token scope.'],
  ['environment', 'id, title, subtitle and ordered checks array. Empty checks render an empty state, never complete.'],
  ['checks[]', 'Unique id, label, tool, status, result, detail, instruction, readyDetail and usedBy. All copy fields are strings.'],
  ['status / result', 'status: ready | blocked | pending. result: ready | blocked; applied only to pending checks on recheck.'],
  ['check', 'Emits { source: all | repair, checks: [{ id, status }] }. all includes every check; repair includes the selected check.'],
  ['complete', 'Emits { environmentId, readyCount } once on transition to all ready. Reset permits a new completion.'],
  ['reset', 'Emits { environmentId } after restoring the fixture snapshot and selecting its first blocker.'],
]
</script>
<template>
  <div class="mg-pt-doc">
    <p>A progress tracker and setup-guide pattern for environment health, tool readiness, and missing prerequisites. The Relay snapshot starts with five ready checks, one blocker and one check awaiting verification.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/progress-tracker/progress-tracker.json" :schema-fields="PROGRESS_TRACKER_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-pt-structure" tabs-aria-label="Progress tracker example">
      <MarginGuidePreview label="Relay · Environment health · Synthetic state">
        <MarginProgressTrackerDemo />
      </MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <ul><li>Guide setup when a local environment or skill is partially ready.</li><li>Show prerequisites blocking PR Auto-Pilot, Maestro, Sessions or worktree verification.</li></ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li>Do not use readiness counts as estimated time remaining for an agent run.</li><li>Do not hide blocking prerequisites behind collapsed copy or replace checks with an unqualified checklist.</li></ul>
    <h2 id="installation">Installation</h2>
    <p>Copy the component, fixture and stylesheet. Mount in a Margin surface with its color tokens and motion duration; the documentation wrapper supplies light and dark previews.</p>
    <PrlCopyBlock label="Installation" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Select a prerequisite to read its setup guidance. Recheck environment resolves pending checks from their synthetic result; blocked checks remain blocked. Simulate fix &amp; verify marks only the selected prerequisite ready. Reset demo restores the original snapshot. No command runs, installation or authentication occurs.</p>
    <p>The component owns a copied snapshot and never mutates the definition. Replacing or deeply editing definition resets the snapshot. Events are demo notifications; connect a separately verified environment service for production checks.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table"><thead><tr><th>API</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, description] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ description }}</td></tr></tbody></table>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li>Tab / Shift+Tab moves through prerequisite buttons, verification, recheck and reset in DOM order.</li><li>Enter / Space activates the focused native button. Selected prerequisites expose aria-pressed.</li><li>No global shortcuts or focus traps. Disabled verification is skipped by native keyboard navigation.</li></ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul><li>The ordered list retains setup sequence; every status is visible text, independent of color.</li><li>A named native progress element exposes completed checks against the total.</li><li>A polite atomic role=status announces recheck, repair and reset results without moving focus.</li><li>Buttons use a 2px #6389ea focus outline with a 3px offset. Blockers stay visible throughout the flow.</li></ul>
    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>The step rail and setup detail sit side by side on desktop, collapse below 860px, and stack header and footer controls below 560px. Long guidance wraps; statuses remain visible.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li>Keep readiness derived from checks; never hardcode a completion percentage or unblock dependent tools without evidence.</li><li>Preserve the ready, blocked and pending states and the fixture result contract. Give every check a unique stable id.</li><li>Keep fixture, schema and agent instructions aligned. Preserve the canonical /margin/progress-tracker route.</li><li>Use synthetic Relay data and clearly label simulation. Never execute the instructional copy as shell commands.</li></ul>
  </div>
</template>
