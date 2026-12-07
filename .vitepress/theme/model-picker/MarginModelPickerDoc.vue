<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import MarginModelPickerDemo from './MarginModelPickerDemo.vue'
import definition from './model-picker.json'
import { MODEL_PICKER_SCHEMA } from '../margin-example-schemas.mjs'
const installSnippet = "import MarginModelPicker from '../.vitepress/theme/model-picker/MarginModelPicker.vue'\nimport definition from '../.vitepress/theme/model-picker/model-picker.json'\nimport '../.vitepress/theme/margin-model-picker.css'"
const usageSnippet = "<MarginModelPicker :definition=\"definition\" :disabled=\"runStarting\" @apply=\"({ modelId, profile }) => setNextRunModel(modelId, profile)\" />"
</script>
<template>
  <div class="mg-mp-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/model-picker/model-picker.json" :schema-fields="MODEL_PICKER_SCHEMA" :code-snippet="usageSnippet" structure-id="mg-mp-structure" tabs-aria-label="Model picker">
      <MarginGuidePreview label="Relay · Maestro model comparison"><MarginModelPickerDemo /></MarginGuidePreview>
    </MarginExampleTabs>
    <h2 id="when-to-use">When to use</h2>
    <p>Choose between fast triage, balanced PR Auto-Pilot reviews, and deep planning before a Maestro run.</p>
    <h2 id="when-not-to-use">When not to use</h2>
    <p>Avoid this control when automation fixes the model or a session is already running.</p>
    <h2 id="installation">Installation</h2>
    <p>Import the Vue component, JSON definition, and margin-model-picker.css inside a Margin surface.</p>
    <PrlCopyBlock label="Installation" :code="installSnippet" />
    <h2 id="usage">Usage</h2>
    <p>Switch task profiles, inspect a model, then use the explicit apply action. Changing profile selects the first available candidate but does not apply it. The initial default is already applied.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />
    <h2 id="api-reference">API reference</h2>
    <p>definition: object, defaults to model-picker.json. disabled: boolean, defaults to false and disables every control. apply: emits { modelId, profile } once per changed selection. Replacing definition resets profile, selection, and applied model to its defaults. No requests or persistence are performed.</p>
    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <p>Tab / Shift+Tab move through radio groups and the apply button. Arrow keys move and select within each native radio group; Space selects a focused radio. Enter / Space activate the apply button. Offline options are disabled and skipped.</p>
    <h2 id="accessibility">Accessibility</h2>
    <p>Native fieldset legends label both groups. Visible text explains speed, quality, cost, and Offline state. Applied state and a polite live status announce changes. Each instance has unique radio names. Focus uses a 2px #6389ea outline with a 3px offset.</p>
    <h2 id="motion">Motion</h2>
    <p>State transitions use var(--motion-duration). Under prefers-reduced-motion: reduce transitions are disabled. No animated scores or automatic selection.</p>
    <h2 id="responsive-behavior">Responsive behavior</h2>
    <p>Below 860px, the comparison and guidance stack in one column. Below 560px, metrics stack and the header wraps. Long model names wrap without horizontal scrolling.</p>
    <h2 id="notes-for-ai">Notes for AI</h2>
    <p>Keep model IDs unique, profiles in picker.profiles, and defaultModelId available in defaultProfile. Each model requires id, name, profile, summary, speed, quality, cost, context, useCase, and available. Empty profiles show an empty state and disable apply. These names and comparisons are synthetic; connect a validated catalog in production. Preserve the explicit apply boundary and never start a session from this picker.</p>
  </div>
</template>
