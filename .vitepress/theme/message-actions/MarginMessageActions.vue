<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, useId, watch} from 'vue'
import messageActionsDef from './message-actions.json'

const props = defineProps({
  definition: { type: Object, default: () => messageActionsDef },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['copy', 'feedback', 'insert'])
const instanceId = useId()
const codeId = `${instanceId}-code`
const expanded = ref(false)
const feedback = ref(null)
const notice = ref('Preview only. Insert prepares a follow-up; no command is executed.')
const copying = ref(false)
const copied = ref(null)
const message = computed(() => props.definition.message)
const codeLines = computed(() => message.value.code.text.split('\n'))
const visibleCode = computed(() => expanded.value
  ? message.value.code.text
  : codeLines.value.slice(0, message.value.code.previewLines).join('\n'))
const canExpand = computed(() => codeLines.value.length > message.value.code.previewLines)
const messageText = computed(() => `${message.value.body}\n\n\`\`\`${message.value.code.language}\n${message.value.code.text}\n\`\`\``)
const ready = computed(() => message.value.status === 'complete')

watch(() => props.definition, () => {
  expanded.value = false
  feedback.value = null
  copied.value = null
  notice.value = 'Message updated. Preview only; no command is executed.'
})

async function copy(target) {
  if (!ready.value || copying.value) return
  const current = message.value
  const text = target === 'code' ? current.code.text : messageText.value
  copying.value = true
  copied.value = null
  try {
    await navigator.clipboard.writeText(text)
    if (message.value !== current) return
    copied.value = target
    notice.value = target === 'code' ? 'Full code block copied.' : 'Message and full code copied.'
    emit('copy', { messageId: current.id, target, text })
  } catch {
    if (message.value === current) notice.value = 'Copy unavailable. Expand the code and select the text to copy manually.'
  } finally {
    copying.value = false
  }
}

function rate(value) {
  if (!ready.value) return
  feedback.value = feedback.value === value ? null : value
  notice.value = feedback.value ? `Feedback selected: ${feedback.value}.` : 'Feedback cleared.'
  emit('feedback', { messageId: message.value.id, value: feedback.value })
}

function insert() {
  if (!ready.value) return
  notice.value = 'Follow-up prepared for the Relay composer. Nothing was sent.'
  emit('insert', { messageId: message.value.id, text: message.value.followUp })
}
</script>

<template>
  <section ref="root" class="mg-ma" aria-label="Message actions">
    <header class="mg-ma__session">
      <div>
        <p class="mg-ma__eyebrow">{{ definition.session.context }}</p>
        <h3>{{ definition.session.title }}</h3>
        <p class="mg-ma__muted">{{ definition.session.worktree }}</p>
      </div>
      <span class="mg-ma__badge">Synthetic session</span>
    </header>

    <article class="mg-ma__message" :aria-label="`${message.author} response`" :aria-busy="!ready">
      <header class="mg-ma__author">
        <span class="mg-ma__avatar" aria-hidden="true">M</span>
        <div><strong>{{ message.author }}</strong><span class="mg-ma__muted"> · {{ message.model }}</span></div>
        <span class="mg-ma__muted">{{ message.time }}</span>
      </header>
      <p class="mg-ma__body">{{ message.body }}</p>
      <div class="mg-ma__code">
        <div class="mg-ma__code-head">
          <div><strong>{{ message.code.filename }}</strong><span class="mg-ma__language">{{ message.code.language }}</span></div>
          <button type="button" :disabled="!ready || copying" @click="copy('code')">
            {{ copied === 'code' ? 'Copied code' : 'Copy code' }}
          </button>
        </div>
        <pre :id="codeId" tabindex="0" :aria-label="`${message.code.filename}, ${expanded ? 'full code' : 'code preview'}`"><code>{{ visibleCode }}</code></pre>
        <button v-if="canExpand" type="button" class="mg-ma__expand" :aria-expanded="expanded" :aria-controls="codeId" @click="expanded = !expanded">
          {{ expanded ? 'Collapse code' : `Expand code · ${codeLines.length} lines` }}
        </button>
      </div>
      <div class="mg-ma__actions" role="group" aria-label="Actions for this message">
        <button type="button" :disabled="!ready || copying" @click="copy('message')">{{ copied === 'message' ? 'Copied message' : 'Copy message' }}</button>
        <div class="mg-ma__feedback" role="group" aria-label="Response feedback">
          <button type="button" :disabled="!ready" :aria-pressed="feedback === 'helpful'" @click="rate('helpful')">Helpful</button>
          <button type="button" :disabled="!ready" :aria-pressed="feedback === 'unhelpful'" @click="rate('unhelpful')">Needs work</button>
        </div>
        <button type="button" class="mg-ma__primary" :disabled="!ready" @click="insert">Insert follow-up <span aria-hidden="true">↗</span></button>
      </div>
      <p v-if="!ready" class="mg-ma__muted">Response in progress. Message actions become available when complete.</p>
    </article>
    <p class="mg-ma__notice" role="status" aria-live="polite">{{ notice }}</p>
    <p class="mg-ma__footnote">{{ definition.footerNote }}</p>
  </section>
</template>
