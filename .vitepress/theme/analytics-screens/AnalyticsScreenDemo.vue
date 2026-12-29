<script setup>
import { inject, ref } from 'vue'
import RevenueAnalytics from './RevenueAnalytics.vue'
import AgentAnalytics from './AgentAnalytics.vue'

const props = defineProps({
  kind: { type: String, required: true },
  theme: { type: String, default: 'margin' },
})

const dark = inject('marginGuidePreviewDark', ref(false))
const mode = ref('sample')
</script>

<template>
  <div
    class="lab b2-bs6"
    :class="[theme === 'felix' ? 'b2-felix' : 'b2-margin', { 'lab-dark': dark }]"
    :data-bs-theme="dark ? 'dark' : 'light'"
    :data-tpl="theme"
  >
    <div class="mg-analytics-demo__bar" role="toolbar" :aria-label="kind === 'agent' ? 'Agent analytics demo states' : 'Revenue analytics demo states'">
      <button type="button" :aria-pressed="mode === 'sample' ? 'true' : 'false'" @click="mode = 'sample'">Sample</button>
      <button type="button" :aria-pressed="mode === 'loading' ? 'true' : 'false'" @click="mode = 'loading'">Loading</button>
      <button type="button" :aria-pressed="mode === 'empty' ? 'true' : 'false'" @click="mode = 'empty'">Empty</button>
    </div>
    <RevenueAnalytics v-if="kind === 'revenue'" :theme="theme" :loading="mode === 'loading'" :empty="mode === 'empty'" />
    <AgentAnalytics v-else :theme="theme" :loading="mode === 'loading'" :empty="mode === 'empty'" />
  </div>
</template>
