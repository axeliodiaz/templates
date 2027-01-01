<script setup>
import { computed, inject, ref } from 'vue'
import MarginCitedAnswer from './MarginCitedAnswer.vue'
import definition from './cited-answer.json'

const dark = inject('marginGuidePreviewDark', ref(false))

const preset = ref('closed')
const runKey = ref(0)
const lastEvent = ref('Closed preview · hover a citation or chip, then open a quoted passage')

const presets = [
  { id: 'closed', label: 'Panel closed' },
  { id: 'open', label: 'Panel open' },
  { id: 'overflow', label: '+N sources' },
  { id: 'no-action', label: 'No action' },
]

const sources = computed(() =>
  preset.value === 'overflow'
    ? [...definition.sources, ...definition.overflowSources]
    : definition.sources,
)
const defaultOpen = computed(() => (preset.value === 'open' ? 'caching' : undefined))
const action = computed(() => (preset.value === 'no-action' ? null : definition.action))

function selectPreset(id) {
  preset.value = id
  runKey.value += 1
  if (id === 'open') lastEvent.value = 'Tokenwise passage open with matching keywords marked'
  else if (id === 'overflow') lastEvent.value = 'Six sources · chips wrap and overflow into +N'
  else if (id === 'no-action') lastEvent.value = 'Tray without a Follow up action'
  else lastEvent.value = 'Closed preview · hover a citation or chip, then open a quoted passage'
}

function onPreviewChange(id) {
  lastEvent.value = id ? `Preview opened: ${id}` : 'Preview closed'
}

function onCopy(quote) {
  lastEvent.value = `Quote copied (${quote.slice(0, 42)}…)`
}

function onOpenSource(source) {
  lastEvent.value = `Open source: ${source.site}`
}

function onAction() {
  lastEvent.value = 'Follow up requested'
}
</script>

<template>
  <div
    class="lab b2-bs6 b2-margin mg-ca-demo"
    :class="{ 'lab-dark': dark }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    data-tpl="margin"
  >
    <div class="mg-ca-demo__bar">
      <div class="mg-ca-demo__controls" role="group" aria-label="Preview states">
        <button
          v-for="p in presets"
          :key="p.id"
          type="button"
          class="mg-ca-demo__btn"
          :aria-pressed="String(preset === p.id)"
          @click="selectPreset(p.id)"
        >
          {{ p.label }}
        </button>
      </div>
      <span class="mg-ca-demo__status">{{ lastEvent }}</span>
    </div>

    <MarginCitedAnswer
      :key="runKey"
      :definition="definition"
      :segments="definition.segments"
      :sources="sources"
      :pages-read="definition.pagesRead"
      :default-open="defaultOpen"
      :action="action"
      :framed="true"
      @preview-change="onPreviewChange"
      @copy-quote="onCopy"
      @open-source="onOpenSource"
      @action="onAction"
    />
  </div>
</template>
