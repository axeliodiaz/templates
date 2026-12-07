<script setup>
import { inject, ref } from 'vue'
import MarginAutonomyDial from './MarginAutonomyDial.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAutonomyDial />
  </div>
</template>
