<script setup>
import { inject, ref } from 'vue'
import MarginEmptyState from './MarginEmptyState.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginEmptyState />
  </div>
</template>
