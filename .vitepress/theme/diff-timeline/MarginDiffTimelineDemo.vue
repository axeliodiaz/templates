<script setup>
import { inject, ref } from 'vue'
import MarginDiffTimeline from './MarginDiffTimeline.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginDiffTimeline />
  </div>
</template>
