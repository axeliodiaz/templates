<script setup>
import { inject, ref } from 'vue'
import FelixNumberTicker from './FelixNumberTicker.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixNumberTicker />
  </div>
</template>
