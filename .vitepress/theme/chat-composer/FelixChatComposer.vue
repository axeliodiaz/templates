<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useId, useSlots, watch } from 'vue'
import defaultDefinition from './chat-composer.json'

const props = defineProps({
  placeholder: { type: String, default: undefined },
  models: { type: Array, default: undefined },
  dictation: { type: String, default: undefined },
  approval: { type: String, default: undefined },
  folders: { type: Array, default: undefined },
  folder: { type: String, default: undefined },
  apps: { type: Array, default: undefined },
  connectedApps: { type: Array, default: undefined },
  tray: { type: Boolean, default: undefined },
  initialValue: { type: String, default: '' },
  initialRecording: { type: Boolean, default: false },
  initialPlanMode: { type: Boolean, default: false },
  initialOpenMenu: { type: String, default: null },
  className: { type: String, default: '' },
  definition: { type: Object, default: () => defaultDefinition },
})

const emit = defineEmits([
  'send',
  'model-change',
  'attach',
  'approval-change',
  'learn-more',
  'folder-change',
  'apps-change',
])

const slots = useSlots()
const uid = useId()

const rootEl = ref(null)
const textareaEl = ref(null)
const plusBtnEl = ref(null)
const approvalBtnEl = ref(null)
const modelBtnEl = ref(null)
const micBtnEl = ref(null)
const folderBtnEl = ref(null)
const appsBtnEl = ref(null)
const openMenuEl = ref(null)
const menuListEl = ref(null)

const draftText = ref(props.initialValue || '')
const attachments = ref([])
const planMode = ref(Boolean(props.initialPlanMode))

const resolvedPlaceholder = computed(() =>
  props.placeholder !== undefined
    ? props.placeholder
    : (props.definition?.placeholder ?? 'Start by typing...'),
)

const resolvedModels = computed(() =>
  Array.isArray(props.models) && props.models.length
    ? props.models
    : (props.definition?.models ?? []),
)

const resolvedApprovalModes = computed(() =>
  props.definition?.approvalModes ?? [
    { id: 'ask', label: 'Request approval', description: 'Always ask before editing outside files or using the internet' },
    { id: 'auto', label: 'Approve for me', description: 'Only ask for potentially unsafe actions' },
    { id: 'full', label: 'Full access', description: 'Unrestricted access to the internet and all files on your computer', danger: true },
  ],
)

const resolvedAttachItems = computed(() => props.definition?.attachItems ?? [])

const resolvedDictation = computed(() =>
  props.dictation !== undefined
    ? props.dictation
    : (props.definition?.dictation ?? 'Draft a short update on the release checklist.'),
)

const resolvedFolders = computed(() =>
  props.folders !== undefined ? props.folders : (props.definition?.folders ?? []),
)

const resolvedApps = computed(() =>
  Array.isArray(props.apps) ? props.apps : (props.definition?.apps ?? []),
)

const resolvedTray = computed(() =>
  props.tray !== undefined ? props.tray : (props.definition?.tray ?? true),
)

const selectedApproval = ref(props.approval ?? props.definition?.approval ?? 'ask')
const approvalSwitched = ref(false)
const selectedModelId = ref(resolvedModels.value[0]?.id ?? 'auto')
const selectedFolder = ref(props.folder !== undefined ? props.folder : null)
const connectedAppIds = ref(
  Array.isArray(props.connectedApps)
    ? [...props.connectedApps]
    : [...(props.definition?.connectedApps ?? ['gmail'])],
)

const currentApprovalObj = computed(
  () =>
    resolvedApprovalModes.value.find((m) => m.id === selectedApproval.value) ||
    resolvedApprovalModes.value[0],
)

const currentModelObj = computed(
  () =>
    resolvedModels.value.find((m) => m.id === selectedModelId.value) ||
    resolvedModels.value[0] || { id: 'auto', name: 'Auto', logo: 'auto' },
)

const previewApps = computed(() => resolvedApps.value.slice(0, 3))
const canSend = computed(() => draftText.value.trim().length > 0)

// Responsive & motion detection
const isNarrow = ref(false)
const reducedMotion = ref(false)
const liveAnnouncement = ref('')

// Menu state
const openMenu = ref(props.initialOpenMenu || null)
const activeIndex = ref(0)
const menuPlacement = ref('above')
const highlightStyle = ref({
  '--hl-y': '0px',
  '--hl-h': '0px',
  '--hl-o': '0',
})

// Voice recording / dictation state
const isRecording = ref(Boolean(props.initialRecording))
const dictationWords = computed(() =>
  String(resolvedDictation.value || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean),
)
const heardWordCount = ref(0)
const confirmedWordCount = ref(0)
let dictationTimer = null
let resizeObs = null
let mediaQuery = null

// Waveform bars (deterministic heights for authentic audio trace)
const waveBars = [
  6, 10, 18, 8, 14, 24, 12, 7, 16, 28, 15, 9, 20, 11, 6, 13, 22, 9, 17, 26,
  12, 8, 15, 19, 10, 6, 14, 25, 11, 8, 18, 22, 13, 7, 15, 20, 9, 12, 24, 10,
]

function announce(msg) {
  liveAnnouncement.value = ''
  void nextTick(() => {
    liveAnnouncement.value = msg
  })
}

function menuId(name) {
  return `ui-cc-menu-${name}-${uid}`
}

function optionId(name, idx) {
  return `ui-cc-opt-${name}-${idx}-${uid}`
}

const activeMenuItems = computed(() => {
  if (openMenu.value === 'plus') {
    const base = resolvedAttachItems.value
      .filter((item) => item.id !== 'folder' || (resolvedTray.value && resolvedFolders.value.length > 0))
      .map((item) => ({
        kind: item.checkbox ? 'plan' : 'attach',
        id: item.id,
        label: item.label,
        description: item.description,
        icon: item.icon,
        section: item.section,
        checked: item.id === 'plan' ? planMode.value : false,
      }))
    if (!resolvedTray.value && resolvedApps.value.length) {
      for (const app of resolvedApps.value) {
        base.push({
          kind: 'app',
          id: app.id,
          label: app.name,
          description: app.description,
          logo: app.logo,
          section: 'Connect apps',
          checked: connectedAppIds.value.includes(app.id),
        })
      }
    }
    return base
  }
  if (openMenu.value === 'approval') {
    return resolvedApprovalModes.value.map((m) => ({
      kind: 'approval',
      id: m.id,
      label: m.label,
      description: m.description,
      danger: Boolean(m.danger),
      selected: selectedApproval.value === m.id,
    }))
  }
  if (openMenu.value === 'model') {
    return resolvedModels.value.map((m) => ({
      kind: 'model',
      id: m.id,
      label: m.name,
      description: m.description,
      logo: m.logo,
      selected: selectedModelId.value === m.id,
    }))
  }
  if (openMenu.value === 'folder') {
    return resolvedFolders.value.map((f) => ({
      kind: 'folder',
      id: f,
      label: f,
      selected: selectedFolder.value === f,
    }))
  }
  if (openMenu.value === 'apps') {
    return resolvedApps.value.map((app) => ({
      kind: 'app',
      id: app.id,
      label: app.name,
      description: app.description,
      logo: app.logo,
      checked: connectedAppIds.value.includes(app.id),
    }))
  }
  return []
})

const activeOptionId = computed(() => {
  if (!openMenu.value || !activeMenuItems.value.length) return undefined
  const idx = Math.max(0, Math.min(activeIndex.value, activeMenuItems.value.length - 1))
  return optionId(openMenu.value, idx)
})

function triggerElFor(name) {
  switch (name) {
    case 'plus':
      return plusBtnEl.value
    case 'approval':
      return approvalBtnEl.value
    case 'model':
      return modelBtnEl.value
    case 'folder':
      return folderBtnEl.value
    case 'apps':
      return appsBtnEl.value
    default:
      return null
  }
}

function defaultIndexFor(name) {
  if (name === 'approval') {
    const i = resolvedApprovalModes.value.findIndex((m) => m.id === selectedApproval.value)
    return i >= 0 ? i : 0
  }
  if (name === 'model') {
    const i = resolvedModels.value.findIndex((m) => m.id === selectedModelId.value)
    return i >= 0 ? i : 0
  }
  if (name === 'folder' && selectedFolder.value) {
    const i = resolvedFolders.value.indexOf(selectedFolder.value)
    return i >= 0 ? i : 0
  }
  return 0
}

function computePlacement(name) {
  const trigger = triggerElFor(name)
  if (!trigger || typeof window === 'undefined') {
    menuPlacement.value = 'above'
    return
  }
  const rect = trigger.getBoundingClientRect()
  const frameEl = trigger.closest('.mg-guide-frame') || trigger.closest('.mg-guide-preview')
  const bounds = frameEl
    ? frameEl.getBoundingClientRect()
    : { top: 0, bottom: window.innerHeight }
  const spaceAbove = rect.top - bounds.top
  const spaceBelow = bounds.bottom - rect.bottom
  const needed = name === 'plus' ? 340 : name === 'folder' ? 220 : 250
  if (spaceAbove >= needed) {
    menuPlacement.value = 'above'
  } else if (spaceBelow >= needed || frameEl) {
    menuPlacement.value = 'below'
  } else {
    menuPlacement.value = spaceAbove >= spaceBelow ? 'above' : 'below'
  }
}

function adjustPlacementAfterRender() {
  const menuEl = openMenuEl.value
  const trigger = triggerElFor(openMenu.value)
  if (!menuEl || !trigger || typeof window === 'undefined') return
  const frameEl = trigger.closest('.mg-guide-frame') || trigger.closest('.mg-guide-preview')
  if (!frameEl) return
  const frameRect = frameEl.getBoundingClientRect()
  const menuRect = menuEl.getBoundingClientRect()
  if (menuPlacement.value === 'above' && menuRect.top < frameRect.top + 4) {
    menuPlacement.value = 'below'
  }
}

function syncHighlight(idx) {
  const listEl = menuListEl.value
  if (!listEl || typeof listEl.querySelectorAll !== 'function') return
  const rows = listEl.querySelectorAll('[data-menu-row]')
  const target = rows[idx]
  if (!target) {
    highlightStyle.value = { '--hl-y': '0px', '--hl-h': '0px', '--hl-o': '0' }
    return
  }
  highlightStyle.value = {
    '--hl-y': `${target.offsetTop}px`,
    '--hl-h': `${target.offsetHeight}px`,
    '--hl-o': '1',
  }
}

function openMenuNamed(name, focusMenu = true) {
  if (isRecording.value) return
  if (openMenu.value === name) {
    closeMenu(false)
    return
  }
  openMenu.value = name
  activeIndex.value = defaultIndexFor(name)
  computePlacement(name)
  void nextTick(() => {
    adjustPlacementAfterRender()
    syncHighlight(activeIndex.value)
    if (focusMenu && openMenuEl.value && typeof openMenuEl.value.focus === 'function') {
      openMenuEl.value.focus()
    }
  })
}

function closeMenu(returnFocus = false) {
  const prev = openMenu.value
  if (!prev) return
  openMenu.value = null
  highlightStyle.value = { '--hl-y': '0px', '--hl-h': '0px', '--hl-o': '0' }
  if (returnFocus) {
    const trigger = triggerElFor(prev)
    void nextTick(() => {
      trigger?.focus?.()
    })
  }
}

function onTriggerKeydown(name, event) {
  if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (openMenu.value === name) {
      closeMenu(true)
    } else {
      openMenuNamed(name, true)
    }
  } else if (event.key === 'Escape' && openMenu.value) {
    event.preventDefault()
    closeMenu(true)
  }
}

function moveHighlight(nextIdx) {
  const count = activeMenuItems.value.length
  if (!count) return
  const wrapped = ((nextIdx % count) + count) % count
  activeIndex.value = wrapped
  void nextTick(() => syncHighlight(wrapped))
}

function onMenuKeydown(event) {
  if (!openMenu.value) return
  const count = activeMenuItems.value.length
  if (!count) return

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    moveHighlight(activeIndex.value + 1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moveHighlight(activeIndex.value - 1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    moveHighlight(0)
  } else if (event.key === 'End') {
    event.preventDefault()
    moveHighlight(count - 1)
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    const item = activeMenuItems.value[activeIndex.value]
    if (item) selectMenuItem(item)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    closeMenu(true)
  } else if (event.key === 'Tab') {
    closeMenu(false)
  }
}

function toggleAppConnection(appId) {
  const exists = connectedAppIds.value.includes(appId)
  const next = exists
    ? connectedAppIds.value.filter((id) => id !== appId)
    : [...connectedAppIds.value, appId]
  connectedAppIds.value = next
  const appObj = resolvedApps.value.find((a) => a.id === appId)
  const appName = appObj?.name || appId
  emit('apps-change', [...next])
  announce(exists ? `${appName} disconnected.` : `${appName} connected.`)
}

function selectMenuItem(item) {
  if (item.kind === 'approval') {
    if (selectedApproval.value !== item.id) approvalSwitched.value = true
    selectedApproval.value = item.id
    emit('approval-change', item.id)
    announce(`Approval mode set to ${item.label}.`)
    closeMenu(true)
    return
  }
  if (item.kind === 'learn-more') {
    emitLearnMore()
    return
  }
  if (item.kind === 'model') {
    selectedModelId.value = item.id
    const fullModel = resolvedModels.value.find((m) => m.id === item.id) || {
      id: item.id,
      name: item.label,
    }
    emit('model-change', fullModel)
    announce(`Model changed to ${fullModel.name}.`)
    closeMenu(true)
    return
  }
  if (item.kind === 'folder') {
    const next = selectedFolder.value === item.id ? null : item.id
    selectedFolder.value = next
    emit('folder-change', next)
    announce(next ? `Working in folder ${next}.` : 'Cleared workspace folder.')
    closeMenu(true)
    return
  }
  if (item.kind === 'app') {
    toggleAppConnection(item.id)
    return
  }
  if (item.kind === 'plan') {
    planMode.value = !planMode.value
    emit('attach', 'plan')
    announce(planMode.value ? 'Plan mode enabled.' : 'Plan mode disabled.')
    return
  }
  if (item.kind === 'attach') {
    emit('attach', item.id)
    if (item.id === 'folder' && resolvedTray.value && resolvedFolders.value.length > 0) {
      openMenu.value = null
      openMenuNamed('folder', true)
      return
    }
    announce(`${item.label} selected.`)
    closeMenu(true)
  }
}

function emitLearnMore() {
  emit('learn-more')
  announce('Approval modes control whether tools ask before running.')
}

function removeAttachment(id) {
  const removed = attachments.value.find((a) => a.id === id)
  attachments.value = attachments.value.filter((a) => a.id !== id)
  if (removed) announce(`Removed ${removed.label}.`)
}

// Auto-resize textarea
function resizeTextarea() {
  const el = textareaEl.value
  if (!el || !el.style) return
  el.style.height = 'auto'
  const maxHeight = 180
  const nextHeight = Math.min(maxHeight, Math.max(78, el.scrollHeight || 78))
  el.style.height = `${nextHeight}px`
}

function onInput(event) {
  draftText.value = event.target.value
  resizeTextarea()
}

function handleSurfaceClick(event) {
  if (isRecording.value) return
  const target = event.target
  if (
    target instanceof Element &&
    (target.closest('button') || target.closest('[role="menu"]') || target.closest('[role="listbox"]'))
  ) {
    return
  }
  textareaEl.value?.focus?.()
}

function handleSend() {
  const trimmed = draftText.value.trim()
  if (!trimmed) return
  closeMenu(false)
  emit('send', trimmed, {
    model: currentModelObj.value.id,
    modelName: currentModelObj.value.name,
    approval: selectedApproval.value,
    folder: selectedFolder.value,
    connectedApps: [...connectedAppIds.value],
    planMode: planMode.value,
    attachments: attachments.value.map((a) => a.label),
  })
  draftText.value = ''
  attachments.value = []
  void nextTick(() => resizeTextarea())
  announce(`Message sent with ${currentModelObj.value.name}.`)
}

function onTextareaKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    handleSend()
  } else if (event.key === 'Escape' && openMenu.value) {
    event.preventDefault()
    closeMenu(false)
  }
}

// Voice dictation / recording
function stopDictationTimer() {
  if (dictationTimer) {
    clearInterval(dictationTimer)
    dictationTimer = null
  }
}

function startRecording() {
  closeMenu(false)
  stopDictationTimer()
  isRecording.value = true
  const total = dictationWords.value.length

  if (reducedMotion.value) {
    heardWordCount.value = total
    confirmedWordCount.value = total
    announce('Recording started. Use recording to insert or Escape to discard.')
    return
  }

  heardWordCount.value = Math.min(2, total)
  confirmedWordCount.value = 0
  announce('Recording started. Use recording to insert or Escape to discard.')

  dictationTimer = setInterval(() => {
    if (heardWordCount.value < total) {
      heardWordCount.value += 1
      confirmedWordCount.value = Math.max(0, heardWordCount.value - 3)
    } else if (confirmedWordCount.value < total) {
      confirmedWordCount.value += 1
    } else {
      stopDictationTimer()
    }
  }, 190)
}

function stopRecording(commit = true) {
  stopDictationTimer()
  const spoken = dictationWords.value
    .slice(0, Math.max(heardWordCount.value, 1))
    .join(' ')
    .trim()
  isRecording.value = false
  heardWordCount.value = 0
  confirmedWordCount.value = 0

  if (commit && spoken) {
    const prefix = draftText.value.trim()
    draftText.value = prefix ? `${prefix} ${spoken}` : spoken
    announce('Dictation inserted into message field.')
    void nextTick(() => {
      resizeTextarea()
      textareaEl.value?.focus?.()
    })
  } else {
    announce('Recording discarded.')
    void nextTick(() => {
      micBtnEl.value?.focus?.()
    })
  }
}

function handleDocumentPointerDown(event) {
  if (!openMenu.value) return
  const target = event.target
  if (
    target instanceof Element &&
    rootEl.value &&
    (target.closest('.ui-cc__menu') || target.closest('[data-cc-trigger]'))
  ) {
    return
  }
  closeMenu(false)
}

function handleDocumentKeydown(event) {
  if (event.key === 'Escape') {
    if (isRecording.value) {
      event.preventDefault()
      stopRecording(false)
    } else if (openMenu.value) {
      event.preventDefault()
      closeMenu(true)
    }
  }
}

function syncNarrow() {
  if (typeof window === 'undefined') return
  const rootWidth = rootEl.value?.getBoundingClientRect?.().width || 0
  const refWidth = rootWidth > 0 ? Math.min(rootWidth, window.innerWidth) : window.innerWidth
  isNarrow.value = refWidth < 400
}

function syncReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion.value && isRecording.value) {
    stopDictationTimer()
    heardWordCount.value = dictationWords.value.length
    confirmedWordCount.value = dictationWords.value.length
  }
}

watch(
  () => props.approval,
  (val) => {
    if (val) selectedApproval.value = val
  },
)

watch(
  () => props.folder,
  (val) => {
    if (val !== undefined) selectedFolder.value = val
  },
)

watch(
  () => props.connectedApps,
  (val) => {
    if (Array.isArray(val)) connectedAppIds.value = [...val]
  },
)

watch(
  () => props.initialRecording,
  (val) => {
    if (val && !isRecording.value) startRecording()
    else if (!val && isRecording.value) stopRecording(false)
  },
)

// Seed initial recording words for SSR / unit tests
if (props.initialRecording) {
  heardWordCount.value = Math.min(4, dictationWords.value.length)
  confirmedWordCount.value = Math.min(2, dictationWords.value.length)
}

onMounted(() => {
  syncReducedMotion()
  syncNarrow()
  resizeTextarea()

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    mediaQuery.addEventListener?.('change', syncReducedMotion)
  }

  if (typeof ResizeObserver === 'function' && rootEl.value) {
    resizeObs = new ResizeObserver(() => syncNarrow())
    resizeObs.observe(rootEl.value)
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', syncNarrow)
    document.addEventListener('pointerdown', handleDocumentPointerDown)
    document.addEventListener('keydown', handleDocumentKeydown)
  }

  if (props.initialRecording) {
    startRecording()
  } else if (props.initialOpenMenu) {
    openMenu.value = null
    openMenuNamed(props.initialOpenMenu, false)
  }
})

onUnmounted(() => {
  stopDictationTimer()
  resizeObs?.disconnect()
  mediaQuery?.removeEventListener?.('change', syncReducedMotion)
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', syncNarrow)
    document.removeEventListener('pointerdown', handleDocumentPointerDown)
    document.removeEventListener('keydown', handleDocumentKeydown)
  }
})
</script>

<template>
  <section
    ref="rootEl"
    class="mg-cc ui-cc"
    :class="[
      className,
      {
        'ui-cc--narrow': isNarrow,
        'ui-cc--recording': isRecording,
        'ui-cc--has-tray': resolvedTray,
        'ui-cc--full-access': selectedApproval === 'full',
      },
    ]"
    aria-label="Chat composer"
  >
    <div class="ui-cc__shell">
      <!-- Upper white writing / recording surface -->
      <div class="ui-cc__card" @click="handleSurfaceClick">
          <div class="ui-cc__field" :class="{ 'is-recording': isRecording }">
          <textarea
            ref="textareaEl"
            :value="draftText"
            class="ui-cc__input"
            :class="{ 'is-recording': isRecording }"
            rows="2"
            :placeholder="resolvedPlaceholder"
            aria-label="Message prompt"
            :readonly="isRecording"
            @input="onInput"
            @keydown="onTextareaKeydown"
          ></textarea>
          <p v-if="isRecording" class="ui-cc__dictation" aria-live="off">
            <span v-if="draftText" class="ui-cc__dictation-word is-confirmed">{{ draftText }}{{ heardWordCount ? ' ' : '' }}</span>
            <span
              v-for="(word, idx) in dictationWords.slice(0, heardWordCount)"
              :key="`w-${idx}`"
              class="ui-cc__dictation-word"
              :class="idx < confirmedWordCount ? 'is-confirmed' : 'is-pending'"
            >{{ idx > 0 ? ' ' : '' }}{{ word }}</span>
          </p>
          </div>

          <!-- Main toolbar -->
          <div class="ui-cc__toolbar">
            <div class="ui-cc__toolbar-left">
              <!-- Plus (+) attach menu -->
              <div class="ui-cc__anchor ui-cc__anchor--plus">
                <button
                  ref="plusBtnEl"
                  type="button"
                  data-cc-trigger="plus"
                  class="ui-cc__icon-btn ui-cc__plus-btn"
                  :class="{ 'is-open': openMenu === 'plus' }"
                  aria-label="Attach or add context"
                  title="Attach or add context"
                  aria-haspopup="menu"
                  :aria-expanded="String(openMenu === 'plus')"
                  :aria-controls="menuId('plus')"
                  @click.stop="openMenuNamed('plus', true)"
                  @keydown="onTriggerKeydown('plus', $event)"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
              </div>

              <!-- Approval mode selector -->
              <div class="ui-cc__anchor ui-cc__anchor--approval">
                <button
                  ref="approvalBtnEl"
                  type="button"
                  data-cc-trigger="approval"
                  class="ui-cc__pill-btn ui-cc__approval-btn"
                  :class="{
                    'is-open': openMenu === 'approval',
                    'is-danger': selectedApproval === 'full',
                  }"
                  :aria-label="`Approval mode: ${currentApprovalObj.label}`"
                  :title="currentApprovalObj.label"
                  aria-haspopup="listbox"
                  :aria-expanded="String(openMenu === 'approval')"
                  :aria-controls="menuId('approval')"
                  @click.stop="openMenuNamed('approval', true)"
                  @keydown="onTriggerKeydown('approval', $event)"
                >
                  <span
                    :key="selectedApproval"
                    class="ui-cc__approval-inner"
                    :class="{ 'is-animated': approvalSwitched }"
                  >
                    <span class="ui-cc__btn-icon" aria-hidden="true">
                      <!-- Request approval: raised hand -->
                      <svg v-if="selectedApproval === 'ask'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12" />
                        <path d="M11 12V5.5a1.5 1.5 0 0 1 3 0V12" />
                        <path d="M14 12V7a1.5 1.5 0 0 1 3 0v7.5" />
                        <path d="M8 13.5 6.2 11.4A1.6 1.6 0 0 0 3.6 13l2.6 5.2A6 6 0 0 0 11.6 21H14a5 5 0 0 0 5-5v-3.5" />
                      </svg>
                      <!-- Approve for me: check circle -->
                      <svg v-else-if="selectedApproval === 'auto'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <polyline points="8.5 12.5 10.8 14.8 15.5 9.8" />
                      </svg>
                      <!-- Full access: warning shield -->
                      <svg v-else viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6l7-3z" />
                        <line x1="12" y1="9" x2="12" y2="13" />
                        <circle cx="12" cy="16" r="0.8" fill="currentColor" />
                      </svg>
                    </span>
                    <span class="ui-cc__approval-label">{{ currentApprovalObj.label }}</span>
                  </span>
                </button>

                <!-- Approval listbox -->
                <div
                  v-if="openMenu === 'approval'"
                  :id="menuId('approval')"
                  ref="openMenuEl"
                  role="listbox"
                  tabindex="-1"
                  aria-label="How should actions be approved?"
                  :aria-activedescendant="activeOptionId"
                  class="ui-cc__menu ui-cc__menu--approval"
                  :data-place="menuPlacement"
                  @keydown="onMenuKeydown"
                >
                  <div class="ui-cc__menu-head">
                    <span>How should actions be approved?</span>
                    <button type="button" class="ui-cc__menu-link" @click.stop="emitLearnMore">Learn more</button>
                  </div>
                  <div ref="menuListEl" class="ui-cc__menu-list" :style="highlightStyle">
                    <span class="ui-cc__menu-hl" aria-hidden="true"></span>
                    <template v-for="(item, idx) in activeMenuItems" :key="item.id">
                      <div
                        :id="optionId('approval', idx)"
                        role="option"
                        data-menu-row
                        class="ui-cc__menu-row"
                        :class="{
                          'is-active': activeIndex === idx,
                          'is-selected': item.selected,
                          'is-danger': item.danger,
                        }"
                        :aria-selected="String(Boolean(item.selected))"
                        @mouseenter="activeIndex = idx; syncHighlight(idx)"
                        @click.stop="selectMenuItem(item)"
                      >
                        <span class="ui-cc__row-icon" aria-hidden="true">
                          <svg v-if="item.id === 'ask'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12" />
                            <path d="M11 12V5.5a1.5 1.5 0 0 1 3 0V12" />
                            <path d="M14 12V7a1.5 1.5 0 0 1 3 0v7.5" />
                            <path d="M8 13.5 6.2 11.4A1.6 1.6 0 0 0 3.6 13l2.6 5.2A6 6 0 0 0 11.6 21H14a5 5 0 0 0 5-5v-3.5" />
                          </svg>
                          <svg v-else-if="item.id === 'auto'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="9" />
                            <polyline points="8.5 12.5 10.8 14.8 15.5 9.8" />
                          </svg>
                          <svg v-else viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6l7-3z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <circle cx="12" cy="16" r="0.8" fill="currentColor" />
                          </svg>
                        </span>
                        <span class="ui-cc__row-body">
                          <span class="ui-cc__row-label">{{ item.label }}</span>
                          <span v-if="item.description" class="ui-cc__row-desc">{{ item.description }}</span>
                        </span>
                        <span class="ui-cc__check" aria-hidden="true">
                          <svg v-if="item.selected" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </div>

            <div class="ui-cc__toolbar-right">
              <div v-if="isRecording" class="ui-cc__recording" aria-label="Voice dictation active">
                <div class="ui-cc__wave" aria-hidden="true">
                  <div class="ui-cc__wave-track">
                    <span
                      v-for="(h, i) in waveBars"
                      :key="`a-${i}`"
                      class="ui-cc__wave-bar"
                      :style="{ height: `${h}px` }"
                    ></span>
                    <span
                      v-for="(h, i) in waveBars"
                      :key="`b-${i}`"
                      class="ui-cc__wave-bar"
                      :style="{ height: `${h}px` }"
                    ></span>
                  </div>
                </div>
                <button
                  type="button"
                  class="ui-cc__icon-btn ui-cc__rec-discard"
                  aria-label="Discard recording"
                  title="Discard recording"
                  @click.stop="stopRecording(false)"
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
                <button
                  type="button"
                  class="ui-cc__send-btn is-ready ui-cc__use-recording"
                  aria-label="Use recording"
                  title="Use recording"
                  @click.stop="stopRecording(true)"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </button>
              </div>
              <template v-else>
              <!-- Model selector -->
              <div class="ui-cc__anchor ui-cc__anchor--model">
                <button
                  ref="modelBtnEl"
                  type="button"
                  data-cc-trigger="model"
                  class="ui-cc__pill-btn ui-cc__model-btn"
                  :class="{ 'is-open': openMenu === 'model' }"
                  :aria-label="`Model: ${currentModelObj.name}`"
                  aria-haspopup="listbox"
                  :aria-expanded="String(openMenu === 'model')"
                  :aria-controls="menuId('model')"
                  @click.stop="openMenuNamed('model', true)"
                  @keydown="onTriggerKeydown('model', $event)"
                >
                  <span class="ui-cc__model-name">{{ currentModelObj.name }}</span>
                  <svg class="ui-cc__chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                <!-- Model listbox -->
                <div
                  v-if="openMenu === 'model'"
                  :id="menuId('model')"
                  ref="openMenuEl"
                  role="listbox"
                  tabindex="-1"
                  aria-label="Model"
                  :aria-activedescendant="activeOptionId"
                  class="ui-cc__menu ui-cc__menu--model"
                  :data-place="menuPlacement"
                  @keydown="onMenuKeydown"
                >
                  <div ref="menuListEl" class="ui-cc__menu-list" :style="highlightStyle">
                    <span class="ui-cc__menu-hl" aria-hidden="true"></span>
                    <div
                      v-for="(item, idx) in activeMenuItems"
                      :id="optionId('model', idx)"
                      :key="item.id"
                      role="option"
                      data-menu-row
                      class="ui-cc__menu-row"
                      :class="{ 'is-active': activeIndex === idx, 'is-selected': item.selected }"
                      :aria-selected="String(Boolean(item.selected))"
                      @mouseenter="activeIndex = idx; syncHighlight(idx)"
                      @click.stop="selectMenuItem(item)"
                    >
                      <span class="ui-cc__row-icon" aria-hidden="true">
                        <svg v-if="item.logo === 'claude'" viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                          <path d="M12 2.4 13.3 8l5.1-2.6-2.6 5.1 5.6 1.3-5.6 1.3 2.6 5.1-5.1-2.6L12 21.6 10.7 16l-5.1 2.6 2.6-5.1L2.6 12l5.6-1.3-2.6-5.1L10.7 8z" />
                        </svg>
                        <svg v-else-if="item.logo === 'gpt'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7">
                          <circle cx="12" cy="12" r="8" />
                          <path d="M12 4v16M4 12h16" />
                        </svg>
                        <svg v-else viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                          <path d="M12 3v4M12 17v4M4.9 6.5l2.8 2.8M16.3 14.7l2.8 2.8M3 12h4M17 12h4" />
                        </svg>
                      </span>
                      <span class="ui-cc__row-body">
                        <span class="ui-cc__row-label">{{ item.label }}</span>
                        <span v-if="item.description" class="ui-cc__row-desc">{{ item.description }}</span>
                      </span>
                      <span class="ui-cc__check" aria-hidden="true">
                        <svg v-if="item.selected" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Voice dictation trigger -->
              <button
                ref="micBtnEl"
                type="button"
                class="ui-cc__icon-btn ui-cc__mic-btn"
                aria-label="Voice input"
                title="Voice input"
                @click.stop="startRecording"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="9" y="3" width="6" height="11" rx="3" />
                  <path d="M5 11a7 7 0 0 0 14 0" />
                  <line x1="12" y1="18" x2="12" y2="21" />
                  <line x1="9" y1="21" x2="15" y2="21" />
                </svg>
              </button>

              <!-- Send button -->
              <button
                type="button"
                class="ui-cc__send-btn"
                :class="{ 'is-ready': canSend }"
                aria-label="Send message"
                title="Send message"
                :aria-disabled="String(!canSend)"
                @click.stop="handleSend"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="12" y1="19" x2="12" y2="5" />
                  <polyline points="6 11 12 5 18 11" />
                </svg>
              </button>
              </template>
            </div>
          </div>

          <!-- Plus (+) menu spanning the composer width -->
          <div
            v-if="openMenu === 'plus'"
            :id="menuId('plus')"
            ref="openMenuEl"
            role="menu"
            tabindex="-1"
            aria-label="Add to the chat"
            :aria-activedescendant="activeOptionId"
            class="ui-cc__menu ui-cc__menu--plus"
            :data-place="menuPlacement"
            @keydown="onMenuKeydown"
          >
            <div ref="menuListEl" class="ui-cc__menu-list" :style="highlightStyle">
              <span class="ui-cc__menu-hl" aria-hidden="true"></span>
              <template v-for="(item, idx) in activeMenuItems" :key="`${item.kind}-${item.id}`">
                <div
                  v-if="item.section && (idx === 0 || activeMenuItems[idx - 1].section !== item.section)"
                  class="ui-cc__menu-section"
                >
                  {{ item.section }}
                </div>
                <div
                  :id="optionId('plus', idx)"
                  :role="item.kind === 'plan' || item.kind === 'app' ? 'menuitemcheckbox' : 'menuitem'"
                  :aria-checked="item.kind === 'plan' || item.kind === 'app' ? String(Boolean(item.checked)) : undefined"
                  data-menu-row
                  class="ui-cc__menu-row"
                  :class="{ 'is-active': activeIndex === idx, 'is-selected': item.checked }"
                  @mouseenter="activeIndex = idx; syncHighlight(idx)"
                  @click.stop="selectMenuItem(item)"
                >
                  <span class="ui-cc__row-icon" aria-hidden="true">
                    <svg v-if="item.icon === 'paperclip'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 12.5 12.6 20.9a5 5 0 0 1-7.1-7.1L13.2 6.1a3.2 3.2 0 0 1 4.5 4.5l-7.4 7.4a1.4 1.4 0 0 1-2-2L15 9.3" />
                    </svg>
                    <svg v-else-if="item.icon === 'claude'" viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                      <path d="M12 2.4 13.3 8l5.1-2.6-2.6 5.1 5.6 1.3-5.6 1.3 2.6 5.1-5.1-2.6L12 21.6 10.7 16l-5.1 2.6 2.6-5.1L2.6 12l5.6-1.3-2.6-5.1L10.7 8z" />
                    </svg>
                    <svg v-else-if="item.icon === 'folder'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z" />
                    </svg>
                    <svg v-else-if="item.icon === 'goal'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="8" />
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 12 19 5" />
                    </svg>
                    <svg v-else-if="item.icon === 'plan'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.2 11.1c.6.5 1 1.2 1 2V17h4.4v-.9c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />
                    </svg>
                    <svg v-else-if="item.icon === 'skill'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 3v4M12 17v4M4.9 6.5l2.8 2.8M16.3 14.7l2.8 2.8M3 12h4M17 12h4M4.9 17.5l2.8-2.8M16.3 9.3l2.8-2.8" />
                    </svg>
                    <svg v-else-if="item.icon === 'draw'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
                    </svg>
                    <svg v-else-if="item.icon === 'documents'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M7 3h7l5 5v13H7z" />
                      <path d="M14 3v5h5" />
                    </svg>
                    <svg v-else-if="item.icon === 'pdf'" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M7 3h7l5 5v13H7z" />
                      <path d="M14 3v5h5" />
                      <path d="M9 14h6M9 17h4" />
                    </svg>
                    <svg v-else-if="item.logo === 'gmail'" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                      <path fill="#EA4335" d="M3 6.5 12 13l9-6.5V18a1 1 0 0 1-1 1h-3V11.2L12 15 7 11.2V19H4a1 1 0 0 1-1-1z" />
                      <path fill="#34A853" d="M3 6.5 7 9.4V19H4a1 1 0 0 1-1-1z" />
                      <path fill="#4285F4" d="M21 6.5 17 9.4V19h3a1 1 0 0 0 1-1z" />
                      <path fill="#FBBC05" d="M3 6.5 12 13l9-6.5L12 4z" />
                    </svg>
                    <svg v-else-if="item.logo === 'slack'" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                      <path fill="#36C5F0" d="M9 4a2 2 0 1 1 0 4H7a2 2 0 1 1 0-4z" />
                      <path fill="#2EB67D" d="M20 9a2 2 0 1 1-4 0V7a2 2 0 1 1 4 0z" />
                      <path fill="#ECB22E" d="M15 20a2 2 0 1 1 0-4h2a2 2 0 1 1 0 4z" />
                      <path fill="#E01E5A" d="M4 15a2 2 0 1 1 4 0v2a2 2 0 1 1-4 0z" />
                    </svg>
                    <svg v-else-if="item.logo === 'clickup'" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                      <path fill="#7B68EE" d="M4 15.5 12 8l8 7.5-2.2 2.2L12 12.3 6.2 17.7z" />
                      <path fill="#FF02F0" d="M6.4 18.8 12 13.6l5.6 5.2-2.1 2L12 17.6l-3.5 3.2z" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </span>
                  <span class="ui-cc__row-body">
                    <span class="ui-cc__row-label">{{ item.label }}</span>
                    <span v-if="item.description" class="ui-cc__row-desc">{{ item.description }}</span>
                  </span>
                  <span
                    v-if="item.kind === 'plan' || item.kind === 'app'"
                    class="ui-cc__row-state"
                    :class="{ 'is-on': item.checked }"
                  >
                    {{ item.checked ? (item.kind === 'app' ? 'Connected' : 'On') : 'Off' }}
                  </span>
                </div>
              </template>
            </div>
          </div>
      </div>

      <!-- Optional recessed footer tray -->
      <div v-if="resolvedTray" class="ui-cc__tray">
        <slot name="foot">
          <!-- Bottom-left folder picker -->
          <div v-if="resolvedFolders.length" class="ui-cc__anchor ui-cc__anchor--folder">
            <button
              ref="folderBtnEl"
              type="button"
              data-cc-trigger="folder"
              class="ui-cc__tray-btn ui-cc__folder-btn"
              :class="{ 'is-open': openMenu === 'folder', 'is-picked': Boolean(selectedFolder) }"
              :title="selectedFolder || 'Work in a folder'"
              :aria-label="selectedFolder ? `Folder: ${selectedFolder}` : 'Work in a folder'"
              aria-haspopup="listbox"
              :aria-expanded="String(openMenu === 'folder')"
              :aria-controls="menuId('folder')"
              @click.stop="openMenuNamed('folder', true)"
              @keydown="onTriggerKeydown('folder', $event)"
            >
              <svg class="ui-cc__tray-icon ui-cc__folder-icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <path fill="currentColor" d="M3.5 6.2A2.2 2.2 0 0 1 5.7 4h3.1c.5 0 1 .2 1.3.6L11.4 6H18a2.2 2.2 0 0 1 2.2 2.2v9.1A2.2 2.2 0 0 1 18 19.5H5.7A2.2 2.2 0 0 1 3.5 17.3V6.2z" />
              </svg>
              <span class="ui-cc__folder-label">{{ selectedFolder || 'Work in a folder' }}</span>
            </button>

            <!-- Folder listbox (aligned with left edge) -->
            <div
              v-if="openMenu === 'folder'"
              :id="menuId('folder')"
              ref="openMenuEl"
              role="listbox"
              tabindex="-1"
              aria-label="Work in a folder"
              :aria-activedescendant="activeOptionId"
              class="ui-cc__menu ui-cc__menu--folder"
              :data-place="menuPlacement"
              @keydown="onMenuKeydown"
            >
              <div class="ui-cc__menu-head"><span>Work in a folder</span></div>
              <div ref="menuListEl" class="ui-cc__menu-list" :style="highlightStyle">
                <span class="ui-cc__menu-hl" aria-hidden="true"></span>
                <div
                  v-for="(item, idx) in activeMenuItems"
                  :id="optionId('folder', idx)"
                  :key="item.id"
                  role="option"
                  data-menu-row
                  class="ui-cc__menu-row"
                  :class="{ 'is-active': activeIndex === idx, 'is-selected': item.selected }"
                  :aria-selected="String(Boolean(item.selected))"
                  @mouseenter="activeIndex = idx; syncHighlight(idx)"
                  @click.stop="selectMenuItem(item)"
                >
                  <span class="ui-cc__check" aria-hidden="true">
                    <svg v-if="item.selected" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <span class="ui-cc__row-body">
                    <span class="ui-cc__row-label">{{ item.label }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Bottom-right Connect apps picker -->
          <div v-if="resolvedApps.length" class="ui-cc__anchor ui-cc__anchor--apps">
            <button
              ref="appsBtnEl"
              type="button"
              data-cc-trigger="apps"
              class="ui-cc__tray-btn ui-cc__apps-btn"
              :class="{ 'is-open': openMenu === 'apps' }"
              :aria-label="`Connect apps (${connectedAppIds.length} connected)`"
              aria-haspopup="menu"
              :aria-expanded="String(openMenu === 'apps')"
              :aria-controls="menuId('apps')"
              @click.stop="openMenuNamed('apps', true)"
              @keydown="onTriggerKeydown('apps', $event)"
            >
              <span class="ui-cc__apps-label">Connect apps</span>
              <span class="ui-cc__app-marks" aria-hidden="true">
                <span
                  v-for="app in previewApps"
                  :key="app.id"
                  class="ui-cc__app-mark"
                  :class="{ 'is-connected': connectedAppIds.includes(app.id) }"
                  :title="`${app.name}${connectedAppIds.includes(app.id) ? ' (connected)' : ''}`"
                >
                  <svg v-if="app.logo === 'gmail'" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
                    <path fill="#EA4335" d="M3 6.5 12 13l9-6.5V18a1 1 0 0 1-1 1h-3V11.2L12 15 7 11.2V19H4a1 1 0 0 1-1-1z" />
                    <path fill="#4285F4" d="M21 6.5 17 9.4V19h3a1 1 0 0 0 1-1z" />
                    <path fill="#FBBC05" d="M3 6.5 12 13l9-6.5L12 4z" />
                  </svg>
                  <svg v-else-if="app.logo === 'slack'" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
                    <path fill="#36C5F0" d="M9 4a2 2 0 1 1 0 4H7a2 2 0 1 1 0-4z" />
                    <path fill="#2EB67D" d="M20 9a2 2 0 1 1-4 0V7a2 2 0 1 1 4 0z" />
                    <path fill="#ECB22E" d="M15 20a2 2 0 1 1 0-4h2a2 2 0 1 1 0 4z" />
                    <path fill="#E01E5A" d="M4 15a2 2 0 1 1 4 0v2a2 2 0 1 1-4 0z" />
                  </svg>
                  <svg v-else-if="app.logo === 'clickup'" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
                    <path fill="#7B68EE" d="M4 15.5 12 8l8 7.5-2.2 2.2L12 12.3 6.2 17.7z" />
                    <path fill="#FF02F0" d="M6.4 18.8 12 13.6l5.6 5.2-2.1 2L12 17.6l-3.5 3.2z" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </span>
              </span>
            </button>

            <!-- Apps menu (aligned with right edge) -->
            <div
              v-if="openMenu === 'apps'"
              :id="menuId('apps')"
              ref="openMenuEl"
              role="menu"
              tabindex="-1"
              aria-label="Apps"
              :aria-activedescendant="activeOptionId"
              class="ui-cc__menu ui-cc__menu--apps"
              :data-place="menuPlacement"
              @keydown="onMenuKeydown"
            >
              <div class="ui-cc__menu-head"><span>Apps</span></div>
              <div ref="menuListEl" class="ui-cc__menu-list" :style="highlightStyle">
                <span class="ui-cc__menu-hl" aria-hidden="true"></span>
                <div
                  v-for="(item, idx) in activeMenuItems"
                  :id="optionId('apps', idx)"
                  :key="item.id"
                  role="menuitemcheckbox"
                  :aria-checked="String(Boolean(item.checked))"
                  data-menu-row
                  class="ui-cc__menu-row"
                  :class="{ 'is-active': activeIndex === idx, 'is-selected': item.checked }"
                  @mouseenter="activeIndex = idx; syncHighlight(idx)"
                  @click.stop="selectMenuItem(item)"
                >
                  <span class="ui-cc__row-icon" aria-hidden="true">
                    <svg v-if="item.logo === 'gmail'" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                      <path fill="#EA4335" d="M3 6.5 12 13l9-6.5V18a1 1 0 0 1-1 1h-3V11.2L12 15 7 11.2V19H4a1 1 0 0 1-1-1z" />
                      <path fill="#4285F4" d="M21 6.5 17 9.4V19h3a1 1 0 0 0 1-1z" />
                      <path fill="#FBBC05" d="M3 6.5 12 13l9-6.5L12 4z" />
                    </svg>
                    <svg v-else-if="item.logo === 'slack'" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                      <path fill="#36C5F0" d="M9 4a2 2 0 1 1 0 4H7a2 2 0 1 1 0-4z" />
                      <path fill="#2EB67D" d="M20 9a2 2 0 1 1-4 0V7a2 2 0 1 1 4 0z" />
                      <path fill="#ECB22E" d="M15 20a2 2 0 1 1 0-4h2a2 2 0 1 1 0 4z" />
                      <path fill="#E01E5A" d="M4 15a2 2 0 1 1 4 0v2a2 2 0 1 1-4 0z" />
                    </svg>
                    <svg v-else-if="item.logo === 'clickup'" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                      <path fill="#7B68EE" d="M4 15.5 12 8l8 7.5-2.2 2.2L12 12.3 6.2 17.7z" />
                      <path fill="#FF02F0" d="M6.4 18.8 12 13.6l5.6 5.2-2.1 2L12 17.6l-3.5 3.2z" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </span>
                  <span class="ui-cc__row-body">
                    <span class="ui-cc__row-label">{{ item.label }}</span>
                    <span v-if="item.description" class="ui-cc__row-desc">{{ item.description }}</span>
                  </span>
                  <span class="ui-cc__row-state" :class="{ 'is-on': item.checked }">
                    {{ item.checked ? 'Connected' : 'Connect' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </slot>
      </div>
    </div>

    <!-- Polite live region for screen reader announcements -->
    <div class="ui-cc__sr-only" role="status" aria-live="polite" aria-atomic="true">
      {{ liveAnnouncement }}
    </div>
  </section>
</template>
