<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'

defineProps({
  intro: { type: String, required: true },
  previewLabel: { type: String, required: true },
  definition: { type: Object, required: true },
  jsonPath: { type: String, required: true },
  schemaFields: { type: Array, required: true },
  codeSnippet: { type: String, required: true },
  structureId: { type: String, required: true },
  tabsAriaLabel: { type: String, required: true },
  installSnippet: { type: String, required: true },
  usageSnippet: { type: String, required: true },
  installLabel: { type: String, default: 'Install the example' },
  whenToUse: { type: Array, required: true },
  whenNotToUse: { type: Array, required: true },
  apiRows: { type: Array, required: true },
  keyboardRows: { type: Array, required: true },
  accessibility: { type: Array, required: true },
  motion: { type: Array, required: true },
  responsive: { type: Array, required: true },
  aiNotes: { type: Array, required: true },
})
</script>

<template>
  <div class="mg-au-doc">
    <p>{{ intro }}</p>

    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      :json-path="jsonPath"
      :schema-fields="schemaFields"
      :code-snippet="codeSnippet"
      :structure-id="structureId"
      :tabs-aria-label="tabsAriaLabel"
    >
      <MarginGuidePreview :label="previewLabel">
        <slot />
      </MarginGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li v-for="item in whenToUse" :key="item">{{ item }}</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li v-for="item in whenNotToUse" :key="item">{{ item }}</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <PrlCopyBlock :label="installLabel" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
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
      <li v-for="item in accessibility" :key="item">{{ item }}</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <ul>
      <li v-for="item in motion" :key="item"><span v-html="item" /></li>
    </ul>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li v-for="item in responsive" :key="item">{{ item }}</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li v-for="item in aiNotes" :key="item"><span v-html="item" /></li>
    </ul>
  </div>
</template>
