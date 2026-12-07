<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginAgentSteeringDemo from './MarginAgentSteeringDemo.vue'
import definition from './agent-steering.json'
import { AGENT_STEERING_SCHEMA } from '../margin-example-schemas.mjs'
const installSnippet = "import MarginAgentSteering from '../.vitepress/theme/agent-steering/MarginAgentSteering.vue'\nimport definition from '../.vitepress/theme/agent-steering/agent-steering.json'\nimport '../.vitepress/theme/margin-agent-steering.css'\n\n<MarginAgentSteering :definition=\"definition\" />"
const usageSnippet = "<MarginAgentSteering\n  :definition=\"definition\"\n  :shortcuts=\"true\"\n  @pause=\"handlePause\"\n  @resume=\"handleResume\"\n  @steer=\"handleSteer\"\n/>"
const apiRows = [["definition.type", "agent-steering discriminator."], ["definition.meta", "eyebrow, title, subtitle header strings."], ["definition.run", "id, title, agent, queue, repository, worktree, status (running | paused), elapsed, checkpoint, currentAction, nextAction, context (string[])."], ["definition.suggestions", "Array of { id, label, instruction }; instructions must be nonempty and at most 600 characters."], ["definition.history", "Initial ordered { id, title, detail } checkpoint records; IDs must be unique."], ["pause / resume", "{ runId, checkpoint, status, nextAction, context }; emitted after the local transition."], ["steer", "Same payload plus instruction, a trimmed nonempty string of at most 600 characters. status is preserved."]]
</script>

<template>
  <div class="mg-as-doc">
    <p>Run controls for Relay operators, with a saved checkpoint and working memory that survive every steering action.</p>
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/agent-steering/agent-steering.json" :schema-fields="AGENT_STEERING_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-as-structure" tabs-aria-label="Agent steering example">
      <MarginGuidePreview label="Relay · steer a Maestro run"><MarginAgentSteeringDemo /></MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <p>Pause, resume, or redirect an active Relay run while keeping its checkpoint, worktree, and session visible. Use it for supervised PR Auto-Pilot work and long-running Maestro sessions.</p>

    <h2 id="when-not-to-use">When not to use</h2>
    <p>Use settings for persistent configuration and a queue for work that has not started. This preview does not execute commands, cancel a process, or acknowledge a backend pause.</p>

    <h2 id="installation">Installation</h2>
    <p>Import the Vue component, JSON fixture, and scoped CSS. Mount inside a Margin token surface with html[data-tpl="margin"].</p>
    <PrlCopyBlock label="Installation" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Switch from Observe to Guide, choose a suggestion or write an instruction, then Apply guidance. Pause run holds new steps at the saved checkpoint; Resume run continues. Guidance changes only the next action and never resumes a paused run. Reset preview restores the fixture. Replacing or mutating definition resets local state.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <p>definition (Object) defaults to agent-steering.json; theme (String) defaults to margin and sets data-theme; shortcuts (Boolean) defaults to true. The component owns local preview state. Connect emitted intents to an application adapter that handles acknowledgements and failures before using these controls on a live run.</p>
    <table class="mg-prl-schema-table"><thead><tr><th>Field / event</th><th>Contract</th></tr></thead><tbody><tr v-for="[field, description] in apiRows" :key="field"><td><code>{{ field }}</code></td><td>{{ description }}</td></tr></tbody></table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab moves through native buttons and the textarea. Enter / Space activates buttons. Cmd/Ctrl+Enter applies valid guidance only within this component in Guide mode. Escape clears a nonempty draft without changing the next action. Set shortcuts=false to disable both custom shortcuts. Composition and repeated key events are ignored.</p>

    <h2 id="accessibility">Accessibility</h2>
    <p>Native buttons expose Observe / Guide selection through aria-pressed. The textarea has a visible label and a 600-character limit; whitespace-only drafts cannot be applied. A polite, atomic status region announces transitions. Running and Paused use text as well as color. Focus stays on the initiating control, with a 2px #6389ea outline and 3px offset.</p>

    <h2 id="motion">Motion</h2>
    <p>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>A two-column workspace and context rail collapse below 860px. Below 560px the header and footer stack; controls wrap and the primary actions fill the available width. Long instructions and worktree names wrap without horizontal scrolling.</p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Keep fixture, schema, and emitted payloads aligned. Preserve runId, checkpoint, and context when steering. Guidance is trimmed, limited to 600 characters, and appended to local history. Never treat a preview state change as a backend acknowledgement. All Relay, Hoy, Maestro, PR Auto-Pilot, ClickUp, and worktree data is synthetic. Do not mutate the input definition or send commands from this example.</p>
  </div>
</template>
