<script setup>
import { inject, ref } from 'vue'
import FelixAgentFindings from './FelixAgentFindings.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>
<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixAgentFindings />
  </div>
</template>
