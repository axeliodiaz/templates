<script setup>
import { inject, ref } from 'vue'
import MarginFallbackChain from './MarginFallbackChain.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginFallbackChain />
  </div>
</template>
