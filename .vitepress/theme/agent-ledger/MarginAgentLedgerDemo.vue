<script setup>
import { inject, ref } from 'vue'
import MarginAgentLedger from './MarginAgentLedger.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
const notice = ref('Select a run to inspect its receipt.')
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAgentLedger @select="({ runId }) => notice = `Selected ${runId}. Receipt shown below.`" />
    <p class="mg-ledger-demo-notice" role="status">{{ notice }}</p>
  </div>
</template>
