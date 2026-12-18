<script setup>
import { inject, ref } from 'vue'
import FelixEmptyState from './FelixEmptyState.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixEmptyState />
  </div>
</template>
