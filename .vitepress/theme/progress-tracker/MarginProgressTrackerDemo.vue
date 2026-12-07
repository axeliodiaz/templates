<script setup>
import { inject, ref } from 'vue'
import MarginProgressTracker from './MarginProgressTracker.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>
<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginProgressTracker />
  </div>
</template>
