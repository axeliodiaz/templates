<script setup>
import { inject, ref } from 'vue'
import MarginSegmentedControl from './MarginSegmentedControl.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginSegmentedControl />
  </div>
</template>
