<script setup>
import { inject, ref } from 'vue'
import MarginThinkingState from './MarginThinkingState.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginThinkingState />
  </div>
</template>
