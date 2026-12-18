<script setup>
import { inject, ref } from 'vue'
import FelixAgentQueue from './FelixAgentQueue.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixAgentQueue theme="felix" />
  </div>
</template>
