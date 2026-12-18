<script setup>
import { inject, ref } from 'vue'
import FelixUsageMeter from './FelixUsageMeter.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixUsageMeter />
  </div>
</template>
