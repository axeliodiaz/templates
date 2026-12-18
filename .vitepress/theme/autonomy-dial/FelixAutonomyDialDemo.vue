<script setup>
import { inject, ref } from 'vue'
import FelixAutonomyDial from './FelixAutonomyDial.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixAutonomyDial />
  </div>
</template>
