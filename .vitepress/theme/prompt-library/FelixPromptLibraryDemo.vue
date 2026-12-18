<script setup>
import { inject, ref } from 'vue'
import FelixPromptLibrary from './FelixPromptLibrary.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixPromptLibrary theme="felix" />
  </div>
</template>
