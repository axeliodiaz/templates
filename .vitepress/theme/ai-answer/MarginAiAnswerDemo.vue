<script setup>
import { computed, inject, ref } from 'vue'
import MarginAiAnswer from './MarginAiAnswer.vue'
import definition from './ai-answer.json'

const dark = inject('marginGuidePreviewDark', ref(false))

const mode = ref('complete')
const streamingActive = ref(false)
const animateStream = ref(false)
const activeQuestion = ref(definition.question)
const activeAnswer = ref(definition.answer)
const activeFollowUps = ref(definition.followUps)
const runKey = ref(0)
const lastEvent = ref('Interactive preview ready · try citations, +N sources, actions, or follow-ups')

const presets = [
  { id: 'complete', label: 'Complete' },
  { id: 'streaming', label: 'Streaming' },
  { id: 'sources', label: 'All sources (+3)' },
  { id: 'feedback', label: 'Negative feedback' },
]

const initialExpanded = computed(() => mode.value === 'sources')
const initialFeedback = computed(() => mode.value === 'feedback')

function selectPreset(id) {
  mode.value = id
  streamingActive.value = id === 'streaming'
  animateStream.value = id === 'streaming'
  activeQuestion.value = definition.question
  activeAnswer.value = definition.answer
  activeFollowUps.value = definition.followUps
  runKey.value += 1
  if (id === 'streaming') lastEvent.value = 'Streaming response with aria-busy="true" and Stop control'
  else if (id === 'sources') lastEvent.value = 'All 6 sources expanded in place'
  else if (id === 'feedback') lastEvent.value = 'Negative feedback panel open for reason capture'
  else lastEvent.value = 'Completed answer with citations, actions, and follow-ups'
}

function onFollowUp(question) {
  const mapped = definition.followUpAnswers?.[question]
  if (mapped) {
    activeQuestion.value = mapped.question
    activeAnswer.value = mapped.answer
    activeFollowUps.value = mapped.followUps
  } else {
    activeQuestion.value = definition.question
    activeAnswer.value = definition.answer
    activeFollowUps.value = definition.followUps
  }
  mode.value = 'complete'
  streamingActive.value = false
  animateStream.value = true
  runKey.value += 1
  lastEvent.value = `Follow-up triggered: "${question}"`
}

function onStop() {
  streamingActive.value = false
  animateStream.value = false
  lastEvent.value = 'Streaming stopped by user'
}

function onRegenerate() {
  streamingActive.value = false
  lastEvent.value = 'Regenerating grounded answer…'
}

function onCopy() {
  lastEvent.value = 'Copied plain answer + numbered source list'
}

function onFeedback(value, reason) {
  lastEvent.value =
    value === 'up'
      ? 'Feedback recorded: helpful'
      : `Feedback recorded: not helpful (${reason || 'no reason'})`
}
</script>

<template>
  <div
    class="lab b2-bs6 b2-margin mg-aia-demo"
    :class="{ 'lab-dark': dark }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    data-tpl="margin"
  >
    <div class="mg-aia-demo__bar">
      <div class="mg-aia-demo__controls" role="group" aria-label="Preview states">
        <button
          v-for="p in presets"
          :key="p.id"
          type="button"
          class="mg-aia-demo__btn"
          :aria-pressed="String(mode === p.id)"
          @click="selectPreset(p.id)"
        >
          {{ p.label }}
        </button>
      </div>
      <span class="mg-aia-demo__status">{{ lastEvent }}</span>
    </div>

    <MarginAiAnswer
      :key="runKey"
      :question="activeQuestion"
      :sources="definition.sources"
      :answer="activeAnswer"
      :follow-ups="activeFollowUps"
      :feedback-reasons="definition.feedbackReasons"
      :streaming="streamingActive"
      :animate="animateStream"
      :initial-expanded-sources="initialExpanded"
      :initial-feedback-open="initialFeedback"
      :framed="true"
      @follow-up="onFollowUp"
      @stop="onStop"
      @regenerate="onRegenerate"
      @copy="onCopy"
      @feedback="onFeedback"
    />
  </div>
</template>
