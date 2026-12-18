<script setup lang="ts">
import { inject, ref } from 'vue'
import FelixAgentFlameGraph from './FelixAgentFlameGraph.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="mg-fg-lab" :class="{ 'lab-dark': dark }">
    <FelixAgentFlameGraph />
  </div>
</template>