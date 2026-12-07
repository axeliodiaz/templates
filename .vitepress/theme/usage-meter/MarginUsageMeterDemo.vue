<script setup>
import { inject, ref } from 'vue'
import MarginUsageMeter from './MarginUsageMeter.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginUsageMeter />
  </div>
</template>
