<script setup>
import { inject, ref } from 'vue'
import FelixFallbackChain from './FelixFallbackChain.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixFallbackChain />
  </div>
</template>
