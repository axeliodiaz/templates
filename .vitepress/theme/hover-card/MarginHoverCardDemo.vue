<script setup>
import { inject, ref } from 'vue'
import MarginHoverCard from './MarginHoverCard.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
const notice = ref('Preview only. Choose “Open in Relay” to simulate navigation.')
function openPreview({ repository, number }) {
  notice.value = `Navigation preview: ${repository}#${number} would open in Relay. No navigation was performed.`
}
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <MarginHoverCard @open="openPreview" />
    <p class="mg-hc__demo-notice" role="status">{{ notice }}</p>
  </div>
</template>
