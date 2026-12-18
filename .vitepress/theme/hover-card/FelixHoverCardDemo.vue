<script setup>
import { inject, ref } from 'vue'
import FelixHoverCard from './FelixHoverCard.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
const notice = ref('Preview only. Choose “Open in Relay” to simulate navigation.')
function openPreview({ repository, number }) {
  notice.value = `Navigation preview: ${repository}#${number} would open in Relay. No navigation was performed.`
}
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixHoverCard @open="openPreview" />
    <p class="mg-hc__demo-notice" role="status">{{ notice }}</p>
  </div>
</template>
