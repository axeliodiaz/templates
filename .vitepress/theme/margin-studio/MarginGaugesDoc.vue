<script setup>
import MarginGaugesDemoPage from '../margin-examples/MarginGaugesDemoPage.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import { MARGIN_STUDIO_COMPONENT_DOCS } from './margin-studio-component-docs.mjs'

const doc = MARGIN_STUDIO_COMPONENT_DOCS.gauges
const usage = '<GaugeLab theme="margin" />'
</script>

<template>
  <div class="mg-studio-component-doc">
    <p>{{ doc.intro }}</p>
    <h2 id="preview-code" class="visually-hidden">Preview / Code</h2>
    <MarginGaugesDemoPage />

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li v-for="(line, i) in doc.whenToUse" :key="i">{{ line }}</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li v-for="(line, i) in doc.whenNotToUse" :key="i">{{ line }}</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <PrlCopyBlock label="Install gauges" :code="doc.install" />

    <h2 id="usage">Usage</h2>
    <PrlCopyBlock label="Usage" :code="usage" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr>
          <th>Field</th>
          <th>Contract</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="[field, role] in doc.apiRows" :key="field">
          <td><code>{{ field }}</code></td>
          <td v-html="role" />
        </tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li v-for="[key, desc] in doc.keyboard" :key="key"><strong>{{ key }}</strong> — {{ desc }}</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <p>Chart labels and values must remain readable in light and dark Margin previews.</p>

    <h2 id="motion">Motion</h2>
    <p v-html="doc.motion" />

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Gauge grid reflows within the preview shell below 860px.</p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>JSON definition in Preview / Structure tabs must match rendered gauges.</p>
  </div>
</template>