<script setup>
import { inject, ref } from 'vue'
import MarginAffectUiPattern from './MarginAffectUiPattern.vue'
import definition from './data/agent-observability.json'

const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginAffectUiPattern :definition="definition" />
  </div>
</template>
