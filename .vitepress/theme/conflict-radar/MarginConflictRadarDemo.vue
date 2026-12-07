<script setup>
import { inject, ref } from 'vue'
import MarginConflictRadar from './MarginConflictRadar.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>
<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin"><MarginConflictRadar /></div>
</template>
