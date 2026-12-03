<script setup>
import { inject, ref } from 'vue'
import MarginAgentLanes from './MarginAgentLanes.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAgentLanes />
  </div>
</template>
