<script setup>
import { inject, ref } from 'vue'
import MarginAgentQueue from './MarginAgentQueue.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAgentQueue theme="margin" />
  </div>
</template>
