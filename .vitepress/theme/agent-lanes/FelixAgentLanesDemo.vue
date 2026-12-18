<script setup>
import { inject, ref } from 'vue'
import FelixAgentLanes from './FelixAgentLanes.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixAgentLanes />
  </div>
</template>
