<script setup>
import { inject, ref } from 'vue'
import MarginAgentFlameGraph from './MarginAgentFlameGraph.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div
    class="lab b2-bs6 b2-margin mg-fg-lab"
    :class="{ 'lab-dark': dark }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    data-tpl="margin"
  >
    <MarginAgentFlameGraph />
  </div>
</template>
