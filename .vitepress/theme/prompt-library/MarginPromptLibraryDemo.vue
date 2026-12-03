<script setup>
import { inject, ref } from 'vue'
import MarginPromptLibrary from './MarginPromptLibrary.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginPromptLibrary theme="margin" />
  </div>
</template>
