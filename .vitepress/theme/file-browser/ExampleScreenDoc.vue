<script setup>
import { computed } from 'vue'
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import IntelligentUiNotesBlock from '../intelligent-ui-notes/IntelligentUiNotesBlock.vue'

const props = defineProps({
  surface: { type: String, default: 'margin' },
  previewLabel: { type: String, required: true },
  definition: { type: Object, required: true },
  jsonPath: { type: String, required: true },
  schemaFields: { type: Array, default: () => [] },
  codeSnippet: { type: String, required: true },
  structureId: { type: String, required: true },
  tabsAriaLabel: { type: String, required: true },
  installSnippet: { type: String, required: true },
  usageSnippet: { type: String, required: true },
  whenToUse: { type: Array, required: true },
  whenNotToUse: { type: Array, required: true },
  apiRows: { type: Array, required: true },
  keyboard: { type: Array, required: true },
  accessibility: { type: Array, required: true },
  motion: { type: String, required: true },
  responsive: { type: Array, required: true },
  aiNotes: { type: Array, required: true },
  intelligentUiSpec: { type: Object, required: true },
})

const Preview = computed(() => (props.surface === 'felix' ? FelixGuidePreview : MarginGuidePreview))
</script>

<template>
  <div class="mg-screen-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      :json-path="jsonPath"
      :schema-fields="schemaFields"
      :code-snippet="codeSnippet"
      :structure-id="structureId"
      :tabs-aria-label="tabsAriaLabel"
    >
      <component :is="Preview" :label="previewLabel">
        <slot />
      </component>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul><li v-for="item in whenToUse" :key="item">{{ item }}</li></ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul><li v-for="item in whenNotToUse" :key="item">{{ item }}</li></ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the Vue screen and scoped stylesheet. Mount it on the {{ surface === 'felix' ? 'Felix' : 'Margin' }} token surface.</p>
    <PrlCopyBlock label="Install" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop / Event</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr v-for="row in apiRows" :key="row[0]">
          <td><code>{{ row[0] }}</code></td>
          <td><code>{{ row[1] }}</code></td>
          <td><code>{{ row[2] }}</code></td>
          <td>{{ row[3] }}</td>
        </tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul><li v-for="item in keyboard" :key="item">{{ item }}</li></ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul><li v-for="item in accessibility" :key="item">{{ item }}</li></ul>

    <h2 id="motion">Motion</h2>
    <p>{{ motion }}</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul><li v-for="item in responsive" :key="item">{{ item }}</li></ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul><li v-for="item in aiNotes" :key="item">{{ item }}</li></ul>
    <IntelligentUiNotesBlock :spec="intelligentUiSpec" />
  </div>
</template>
