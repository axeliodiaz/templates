<script setup>
import { inject, ref } from 'vue'
import MarginMemoryPanel from './MarginMemoryPanel.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginMemoryPanel />
  </div>
</template>
