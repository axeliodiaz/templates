<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import FelixPromptLibraryDemo from './FelixPromptLibraryDemo.vue'
import promptLibraryDef from './prompt-library.json'
import { PROMPT_LIBRARY_SCHEMA } from '../margin-example-schemas.mjs'

const installSnippet = `import promptLibraryDef from '../.vitepress/theme/prompt-library/prompt-library.json'
import FelixPromptLibrary from '../.vitepress/theme/prompt-library/FelixPromptLibrary.vue'

<FelixPromptLibrary :definition="promptLibraryDef" />`

const usageSnippet = `<FelixPromptLibrary
  :definition="promptLibraryDef"
  @insert="({ playbookId, values, prompt }) => sendToMaestro({ playbookId, values, prompt })"
  @copy="({ prompt }) => console.log(prompt)"
/>`

const apiRows = [
  ['definition.library.playbooks', 'Array of playbook records with `id`, `category`, `title`, `summary`, `model`, `tags`, `template`, and `variables`.'],
  ['variables[]', 'Inline placeholders rendered as `{{variable}}` with `label`, `required`, and `example` metadata.'],
  ['assembledPrompt', 'Computed prompt string after replacing every `{{variable}}` with the current form value.'],
  ['canInsert', 'Boolean gate for the primary action; only true when all required variables are filled.'],
  ['insert / copy events', 'Payload includes `playbookId`, current `values`, and the final `prompt` string.'],
]

const keyboardRows = [
  ['Tab / Shift+Tab', 'Move between filters, playbook cards, variable fields, and actions in DOM order.'],
  ['Enter / Space', 'Activate a filter chip or select a playbook card.'],
  ['Cmd/Ctrl+Enter', 'Insert the assembled prompt when all required variables are valid.'],
]

</script>

<template>
  <div class="mg-pl-doc">
    <p>
      A reusable Prompt Library for Relay and Maestro. It lets operators choose a playbook, fill inline
      <code v-pre>{{variable}}</code> slots, preview the fully assembled prompt, and only enable
      insertion once required context is complete.
    </p>

    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="promptLibraryDef"
      json-path=".vitepress/theme/prompt-library/prompt-library.json"
      :schema-fields="PROMPT_LIBRARY_SCHEMA"
      code-snippet='<FelixPromptLibrary :definition="promptLibraryDef" @insert="handleInsert" />'
      structure-id="mg-pl-structure"
      tabs-aria-label="Prompt library"
    >
      <FelixGuidePreview label="Relay · Maestro playbooks with inline variables">
        <FelixPromptLibraryDemo />
      </FelixGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>When Relay needs reusable Maestro prompts with consistent wording and safe variable slots.</li>
      <li>When an operator must preview the exact assembled prompt before sending it to a model.</li>
      <li>When a flow should stay disabled until required context like PR number, repo, or ClickUp task is present.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Do not use it for free-form chat where the prompt should be written ad hoc from scratch.</li>
      <li>Do not hide sensitive values in playbooks that should never be copied into a shared preview.</li>
      <li>Do not replace a full workflow builder when a task needs branching, approvals, or multi-step automation.</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>
      The Margin example is self-contained: import the JSON contract and the Vue module, then mount it inside a
      Relay or VitePress surface.
    </p>
    <PrlCopyBlock label="Install the prompt library example" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>
      Treat the library as a controlled playbook picker: selection changes the variable form, and successful insert
      emits the final prompt string plus the playbook metadata.
    </p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Field</th><th>Role</th></tr>
      </thead>
      <tbody>
        <tr v-for="[field, role] in apiRows" :key="field">
          <td><code>{{ field }}</code></td>
          <td>{{ role }}</td>
        </tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Shortcut</th><th>Behavior</th></tr>
      </thead>
      <tbody>
        <tr v-for="[shortcut, behavior] in keyboardRows" :key="shortcut">
          <td><code>{{ shortcut }}</code></td>
          <td>{{ behavior }}</td>
        </tr>
      </tbody>
    </table>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>All variables use visible labels and never rely on placeholder text alone.</li>
      <li>The primary action is disabled until required fields are filled, and the validation copy is exposed as live feedback.</li>
      <li>Focus rings follow the Margin pattern: 2px <code>#6389ea</code> outline with a 3px offset.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <ul>
      <li>Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) via <code>useMarginExampleMotion</code>. Playbook rails, composer fields, and action chips participate.</li>
      <li>Card, chip, and button transitions use <code>var(--motion-duration)</code> for border, fill, and lift changes. With <code>prefers-reduced-motion: reduce</code>, entrances, hover lift, and animated transitions are disabled.</li>
      <li>The assembled preview does not animate text replacement, which keeps copy and validation stable while typing.</li>
    </ul>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>At desktop widths the library uses a two-column rail + composer layout.</li>
      <li>Below 860px it collapses into a single column so the playbook list stays readable without horizontal scroll.</li>
      <li>Below 560px the header stacks and action buttons become full-width for thumb-friendly tapping.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep the final prompt deterministic: the assembled preview should match the emitted insert payload byte-for-byte.</li>
      <li>Preserve <code v-pre>{{variable}}</code> tokens in source templates and only replace them at render time.</li>
      <li>Block insertion when any required variable is empty, but allow optional fields to remain blank.</li>
    </ul>
  </div>
</template>
