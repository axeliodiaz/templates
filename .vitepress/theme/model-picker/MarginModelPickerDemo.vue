<script setup>
import { inject, ref } from 'vue'
import MarginModelPicker from './MarginModelPicker.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
</script>
<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin"><MarginModelPicker /></div>
</template>
