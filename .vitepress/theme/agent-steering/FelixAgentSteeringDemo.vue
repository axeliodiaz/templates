<script setup>
import { inject, ref } from 'vue'
import FelixAgentSteering from './FelixAgentSteering.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixAgentSteering />
  </div>
</template>
