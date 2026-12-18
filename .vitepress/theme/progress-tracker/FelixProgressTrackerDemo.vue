<script setup>
import { inject, ref } from 'vue'
import FelixProgressTracker from './FelixProgressTracker.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>
<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixProgressTracker />
  </div>
</template>
