<script setup>
import { inject, ref } from 'vue'
import FelixFlowBuilder from './FelixFlowBuilder.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixFlowBuilder />
  </div>
</template>
