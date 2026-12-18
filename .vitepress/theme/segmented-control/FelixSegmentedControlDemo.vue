<script setup>
import { inject, ref } from 'vue'
import FelixSegmentedControl from './FelixSegmentedControl.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixSegmentedControl />
  </div>
</template>
