<script setup>
import { computed, inject, ref } from 'vue'
import MarginChatComposer from './MarginChatComposer.vue'
import definition from './chat-composer.json'

const dark = inject('marginGuidePreviewDark', ref(false))

const preset = ref('default')
const runKey = ref(0)
const lastSent = ref(null)
const lastEvent = ref('Try typing, opening menus (+, approval, model, folder, apps), or starting voice dictation')

const presets = [
  { id: 'default', label: 'Default (tray)' },
  { id: 'no-tray', label: 'No tray' },
  { id: 'recording', label: 'Recording' },
  { id: 'full-access', label: 'Full access' },
]

const trayEnabled = computed(() => preset.value !== 'no-tray')
const initialRecording = computed(() => preset.value === 'recording')
const activeApproval = computed(() => (preset.value === 'full-access' ? 'full' : definition.approval))

function selectPreset(id) {
  preset.value = id
  runKey.value += 1
  if (id === 'no-tray') {
    lastEvent.value = 'Tray hidden · app connections moved into the + menu'
  } else if (id === 'recording') {
    lastEvent.value = 'Recording dictation · press Stop to insert or Esc to discard'
  } else if (id === 'full-access') {
    lastEvent.value = 'Full access active · red alert state on approval selector'
  } else {
    lastEvent.value = 'Default state with recessed folder & Connect apps tray'
  }
}

function onSend(message, details) {
  lastSent.value = {
    message,
    model: details.modelName || details.model,
    approval: details.approval,
    folder: details.folder,
    appsCount: details.connectedApps.length,
  }
  lastEvent.value = `Sent with ${details.modelName || details.model} (${details.approval})`
}

function onModelChange(model) {
  lastEvent.value = `Model selected: ${model.name}`
}

function onApprovalChange(mode) {
  const labels = { ask: 'Request approval', auto: 'Approve for me', full: 'Full access' }
  lastEvent.value = `Approval mode: ${labels[mode] || mode}`
}

function onAttach(item) {
  lastEvent.value = `Plus menu action: ${item}`
}

function onLearnMore() {
  lastEvent.value = 'Learn more: Request approval asks first; Full access runs tools automatically'
}

function onFolderChange(folder) {
  lastEvent.value = folder ? `Workspace folder: ${folder}` : 'Workspace folder cleared'
}

function onAppsChange(connected) {
  lastEvent.value = connected.length
    ? `Connected apps (${connected.length}): ${connected.join(', ')}`
    : 'No apps connected'
}
</script>

<template>
  <div
    class="lab b2-bs6 b2-margin mg-cc-demo"
    :class="{ 'lab-dark': dark }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    data-tpl="margin"
  >
    <div class="mg-cc-demo__bar">
      <div class="mg-cc-demo__controls" role="group" aria-label="Preview states">
        <button
          v-for="p in presets"
          :key="p.id"
          type="button"
          class="mg-cc-demo__btn"
          :aria-pressed="String(preset === p.id)"
          @click="selectPreset(p.id)"
        >
          {{ p.label }}
        </button>
      </div>
      <span class="mg-cc-demo__status">{{ lastEvent }}</span>
    </div>

    <div class="mg-cc-demo__stage">
      <MarginChatComposer
        :key="runKey"
        :definition="definition"
        :placeholder="definition.placeholder"
        :models="definition.models"
        :dictation="definition.dictation"
        :approval="activeApproval"
        :folders="definition.folders"
        :apps="definition.apps"
        :connected-apps="definition.connectedApps"
        :tray="trayEnabled"
        :initial-recording="initialRecording"
        @send="onSend"
        @model-change="onModelChange"
        @approval-change="onApprovalChange"
        @attach="onAttach"
        @learn-more="onLearnMore"
        @folder-change="onFolderChange"
        @apps-change="onAppsChange"
      />
    </div>

    <div
      v-if="lastSent"
      class="mg-cc-demo__sent"
      role="status"
      aria-live="polite"
    >
      <span class="mg-cc-demo__sent-badge">Sent</span>
      <span class="mg-cc-demo__sent-text">“{{ lastSent.message }}”</span>
      <span class="mg-cc-demo__sent-meta">
        {{ lastSent.model }} · {{ lastSent.approval }}{{ lastSent.folder ? ` · ${lastSent.folder}` : '' }}
      </span>
    </div>
  </div>
</template>
