<script setup>
import { inject, ref } from 'vue'
import FelixFilterMenu from './FelixFilterMenu.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixFilterMenu />
  </div>
</template>
