<script setup>
import { inject, ref } from 'vue'
import MarginAgentSteering from './MarginAgentSteering.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAgentSteering />
  </div>
</template>
