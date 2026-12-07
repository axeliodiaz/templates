<script setup>
import { inject, ref } from 'vue'
import MarginFlowBuilder from './MarginFlowBuilder.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginFlowBuilder />
  </div>
</template>
