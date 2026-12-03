<script setup>
import { inject, ref } from 'vue'
import MarginAgentFlameGraph from './MarginAgentFlameGraph.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="mg-fg-lab lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAgentFlameGraph />
  </div>
</template>
