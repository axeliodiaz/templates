<script setup>
import { inject, ref } from 'vue'
import FelixDiffTimeline from './FelixDiffTimeline.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixDiffTimeline />
  </div>
</template>
