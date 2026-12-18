<script setup>
import { inject, ref } from 'vue'
import FelixAgentObservability from './FelixAgentObservability.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixAgentObservability />
  </div>
</template>
