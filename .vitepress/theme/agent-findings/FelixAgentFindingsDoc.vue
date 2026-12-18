<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import FelixAgentFindingsDemo from './FelixAgentFindingsDemo.vue'
import definition from './agent-findings.json'
import { AGENT_FINDINGS_SCHEMA } from '../margin-example-schemas.mjs'
const installSnippet = `import FelixAgentFindings from './agent-findings/FelixAgentFindings.vue'
import definition from './agent-findings/agent-findings.json'
import './felix-agent-findings.css'`
const usageSnippet = `<FelixAgentFindings :definition="definition"
  @triage="handleTriage" @inspect="openDiffContext" />`
</script>
<template>
  <div class="mg-af-doc">
    
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" :schema-fields="AGENT_FINDINGS_SCHEMA"
      json-path=".vitepress/theme/agent-findings/agent-findings.json" :code-snippet="usageSnippet"
      structure-id="mg-af-structure" tabs-aria-label="Agent findings example">
      <FelixGuidePreview label="Relay · GitHub pre-review findings">
        <FelixAgentFindingsDemo />
      </FelixGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Surface likely bugs, risks, and missing tests before a human reviewer opens the GitHub diff.</li>
      <li>Compare severity, confidence, evidence, and suggested next patches in a Relay pre-review.</li>
    </ul>
    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Do not treat a scan as merge approval or low-confidence speculation as a blocking bug.</li>
      <li>Use a full diff viewer for editing code and a human review for final decisions.</li>
    </ul>
    <h2 id="installation">Installation</h2>
    <ul>
      <li>Import FelixAgentFindings.vue and agent-findings.json from .vitepress/theme/agent-findings/. Import .vitepress/theme/felix-agent-findings.css once, inside a Felix token surface with html[data-tpl=&quot;margin&quot;].</li>
    </ul>
    <PrlCopyBlock label="Installation" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <ul>
      <li>Search by title, file, or category; combine severity and status filters. Select a finding to inspect evidence and the suggested next patch.</li>
      <li>Acknowledge, Dismiss, and Reopen change local state and emit triage. Inspect emits a diff-context request. The preview performs no network writes or patches.</li>
    </ul>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <ul>
      <li>definition: Object, defaults to agent-findings.json. Replacing the definition resets local decisions; inputs are never mutated.</li>
      <li>definition.type: agent-findings. definition.review: title, repository, pullRequest, headSha, agent, scope.</li>
      <li>definition.findings: ordered array with unique id, severity (High/Medium/Low), status (Open/Acknowledged/Dismissed), title, file, line (positive integer), category, confidence (0–100), summary, evidence, reason, suggestion. Empty arrays are supported.</li>
      <li>triage event: { findingId, status }. inspect event: { findingId, file, line }. Hosts own persistence and diff navigation.</li>
      <li>Filters initially show All. The first matching finding is selected; filtering out the selection selects the next first match. Counts reflect local decisions.</li>
    </ul>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li>Tab / Shift+Tab moves through search, native selects, finding buttons, and actions in DOM order. Enter / Space activates buttons.</li>
      <li>Arrow keys operate native select menus. Escape in search clears the query. No global shortcuts or focus traps.</li>
    </ul>
    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Visible search and select labels, pressed selection buttons, and polite status feedback communicate state without color alone. Severity, confidence, and decision state use text.</li>
      <li>Focus rings use a 2px #0f8c8b outline with a 3px offset. Disabled actions prevent repeating the current decision.</li>
      <li>Focus stays on the activated control unless triage removes the current finding from a status filter; then focus returns to the Status select.</li>
    </ul>
    <h2 id="motion">Motion</h2>
    <ul>
      <li>Rows and panels entrance-stagger on preview mount (320ms, 8px rise, cubic-bezier(0.16, 1, 0.3, 1), 30ms stagger). Open and matching counts tween over ~320ms when filters or triage change.</li>
      <li>Button fill and border transitions use var(--motion-duration). Status badges pulse briefly when data-state changes. Under prefers-reduced-motion: reduce, entrances, count tweens, and transitions are instant.</li>
    </ul>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>Below 860px the findings rail and detail panel stack into one column. Below 560px filters stack and action buttons fill the width.</li>
      <li>File paths and evidence wrap so the preview remains readable at narrow widths.</li>
    </ul>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Preserve the canonical /felix/agent-findings route and the Relay GitHub / Pre-review vocabulary. Use realistic synthetic state, never production findings.</li>
      <li>Keep the JSON, AGENT_FINDINGS_SCHEMA, events, and agent instructions aligned. Preserve evidence separately from suggestions.</li>
      <li>Decisions are local until a host persists triage. Inspect requests navigation only; never imply a patch or GitHub comment was applied.</li>
    </ul>
  </div>
</template>
