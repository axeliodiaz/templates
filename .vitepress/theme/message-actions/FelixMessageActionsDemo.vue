<script setup>
import { inject, ref } from 'vue'
import FelixMessageActions from './FelixMessageActions.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
const followUp = ref('')
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <FelixMessageActions @insert="({ text }) => followUp = text" />
    <label class="mg-ma-demo__composer">
      <span>Relay composer · draft only</span>
      <textarea v-model="followUp" rows="3" placeholder="Insert a follow-up from the message above…" />
    </label>
  </div>
</template>
