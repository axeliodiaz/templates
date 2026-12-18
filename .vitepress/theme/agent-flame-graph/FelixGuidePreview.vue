<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, provide, ref } from 'vue'
import { mountMarginExampleMotion } from '../margin-example-motion.mjs'

defineProps<{ label?: string }>()
const dark = ref(false)
const motionReady = ref(false)
provide('marginGuidePreviewDark', dark)

const frame = ref<HTMLElement | null>(null)
let stopMotion: (() => void) | undefined

onMounted(() => {
  requestAnimationFrame(() => {
    motionReady.value = true
    void nextTick(() => {
      stopMotion = mountMarginExampleMotion(frame.value ?? undefined)
    })
  })
})
onUnmounted(() => stopMotion?.())

function toggle() {
  dark.value = !dark.value
}
</script>

<template>
  <div
    class="mg-guide-preview fx-guide-preview"
    :class="{ 'lab-dark': dark, 'mg-guide-motion': motionReady }"
  >
    <div class="mg-guide-toolbar" aria-label="Preview appearance">
      <div class="mg-guide-toolbar__actions">
        <button type="button" class="mg-guide-toggle" @click="toggle">
          {{ dark ? 'Light' : 'Dark' }} preview
        </button>
      </div>
      <span v-if="label" class="mg-guide-label">{{ label }}</span>
    </div>
    <div ref="frame" class="mg-guide-frame">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.mg-guide-preview {
  --bg: #fefcf9;
  --surface: #ffffff;
  --ink: #082422;
  --muted: #636158;
  --line: #cfcabf;
  --soft: #efebe7;
  border: 1px solid var(--line);
  border-radius: 16px;
  margin: 20px 0;
  overflow: hidden;
  background: var(--bg);
  color: var(--ink);
}
.mg-guide-preview.lab-dark {
  --bg: #082422;
  --surface: #234343;
  --ink: #fefcf9;
  --muted: #97cbc9;
  --line: #35605f;
  --soft: #152b2a;
}
.mg-guide-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
  flex-wrap: wrap;
}
.mg-guide-toggle {
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  border-radius: calc(1rem + 999px);
  min-height: 32px;
  padding: 7px 12px;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.mg-guide-toggle:hover {
  border-color: #0f8c8b;
  background: var(--soft);
}
.mg-guide-toggle:focus-visible {
  outline: 2px solid #2bf2f1;
  outline-offset: 3px;
}
.mg-guide-label {
  font-size: 12px;
  color: var(--muted);
  margin-left: auto;
}
@media (max-width: 640px) {
  .mg-guide-toggle {
    min-height: 44px;
    padding: 10px 14px;
  }
}
@media (max-width: 420px) {
  .mg-guide-label {
    flex: 1 1 100%;
    margin-left: 0;
  }
}
.mg-guide-frame {
  padding: 18px;
  min-width: 0;
}
</style>