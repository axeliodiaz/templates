<script setup>
import { inject, ref } from 'vue'
import MarginFilterMenu from './MarginFilterMenu.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginFilterMenu />
  </div>
</template>
