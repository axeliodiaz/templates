<script setup>
import { inject, ref } from 'vue'
import MarginAgentFindings from './MarginAgentFindings.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>
<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAgentFindings />
  </div>
</template>
