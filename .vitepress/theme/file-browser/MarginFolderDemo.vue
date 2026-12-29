<script setup>
import { inject, ref } from 'vue'
import FileBrowserScreen from './FileBrowserScreen.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
const mode = ref('sample')
</script>

<template>
  <div class="lab b2-bs6 b2-margin mg-fb-demo" :class="{ 'lab-dark': dark }" :data-bs-theme="dark ? 'dark' : 'light'" data-tpl="margin">
    <div class="mg-fb-demo__bar" role="toolbar" aria-label="Folder demo data">
      <button type="button" class="mg-fb-demo__btn" :aria-pressed="mode === 'sample'" @click="mode = 'sample'">Sample</button>
      <button type="button" class="mg-fb-demo__btn" :aria-pressed="mode === 'loading'" @click="mode = 'loading'">Loading</button>
      <button type="button" class="mg-fb-demo__btn" :aria-pressed="mode === 'empty'" @click="mode = 'empty'">Empty</button>
      <p class="mg-fb-demo__status" role="status">Synthetic Spring Launch folder — uploads stay in this preview.</p>
    </div>
    <FileBrowserScreen mode="folder" folder="spring-launch" theme="margin" :loading="mode === 'loading'" :empty="mode === 'empty'" />
  </div>
</template>
