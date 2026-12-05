<script setup>
import { inject, ref } from 'vue'
import MarginAgentObservability from './MarginAgentObservability.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAgentObservability />
  </div>
</template>
