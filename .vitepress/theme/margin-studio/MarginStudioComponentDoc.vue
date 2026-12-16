<script setup>
import MarginDemoShell from '../margin-demos/MarginDemoShell.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import { MARGIN_STUDIO_COMPONENT_DOCS } from './margin-studio-component-docs.mjs'

const props = defineProps({
  slug: { type: String, required: true },
  usage: { type: String, required: true },
})

const doc = MARGIN_STUDIO_COMPONENT_DOCS[props.slug]
if (!doc) throw new Error(`Missing studio component doc: ${props.slug}`)
</script>

<template>
  <div class="mg-studio-component-doc">
    <p v-if="doc.intro">{{ doc.intro }}</p>

    <h2 id="preview-code">Preview / Code</h2>
    <MarginDemoShell :copy="usage">
      <slot />
    </MarginDemoShell>
    <PrlCopyBlock label="Usage" :code="usage" />

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li v-for="(line, i) in doc.whenToUse" :key="`w-${i}`">{{ line }}</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li v-for="(line, i) in doc.whenNotToUse" :key="`n-${i}`">{{ line }}</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the Vue source from this docs repo into a Vue 3 app with Margin tokens (<code>html[data-tpl="margin"]</code>) and <code>--motion-duration</code> defined.</p>
    <PrlCopyBlock :label="`Install ${slug}`" :code="doc.install" />

    <h2 id="usage">Usage</h2>
    <PrlCopyBlock label="Markup" :code="usage" />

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
    <p>Visible labels on controls; do not rely on color alone for state. {{ doc.a11y || 'Preserve Margin focus rings and reduced-motion behavior.' }}</p>

    <h2 id="motion">Motion</h2>
    <p v-html="doc.motion" />

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>{{ doc.responsive || 'Preview panels reflow to one column on narrow viewports; avoid horizontal scroll.' }}</p>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Synthetic data only. Keep usage strings aligned with the live preview. Do not invent backend APIs for local simulations.</p>
  </div>
</template>