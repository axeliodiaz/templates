<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, provide, ref } from 'vue'
import { mountMarginExampleMotion } from '../margin-example-motion.mjs'

defineProps<{ label?: string }>()

/** Site mode (`html.felix.felix-dark`); the preview follows it until toggled. */
const siteDark = ref(false)
/** Explicit preview choice, cleared back to the site mode by the toolbar reset. */
const override = ref<'dark' | 'light' | null>(null)
const motionReady = ref(false)

const mode = computed(() => override.value ?? (siteDark.value ? 'dark' : 'light'))
const dark = computed(() => mode.value === 'dark')
const explicitLight = computed(() => !dark.value && siteDark.value)
provide('marginGuidePreviewDark', dark)

const frame = ref<HTMLElement | null>(null)
let stopMotion: (() => void) | undefined
let observer: MutationObserver | undefined

function readSiteMode() {
  // Felix pages carry `felix` and toggle `felix-dark` (see .vitepress/theme/index.ts).
  // The shell is force-dark, so `dark` alone says nothing about the Felix mode.
  const root = document.documentElement
  siteDark.value = root.classList.contains('felix')
    ? root.classList.contains('felix-dark')
    : root.classList.contains('dark')
}

onMounted(() => {
  readSiteMode()
  observer = new MutationObserver(readSiteMode)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  requestAnimationFrame(() => {
    motionReady.value = true
    void nextTick(() => {
      stopMotion = mountMarginExampleMotion(frame.value ?? undefined)
    })
  })
})
onUnmounted(() => {
  stopMotion?.()
  observer?.disconnect()
})

function toggle() {
  override.value = dark.value ? 'light' : 'dark'
}
</script>

<template>
  <div
    class="mg-guide-preview fx-guide-preview"
    :class="{ 'lab-dark': dark, 'lab-light': explicitLight, 'mg-guide-motion': motionReady }"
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
/* Site dark mode reaches the preview before the component mounts, and stays
   out of the way when the reader asks for a light preview (`.lab-light`). */
:global(html.felix.felix-dark) .mg-guide-preview:not(.lab-light) {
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