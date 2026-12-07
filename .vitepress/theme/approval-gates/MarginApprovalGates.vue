<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, nextTick, ref, watch} from 'vue'
import approvalGatesDef from './approval-gates.json'

const props = defineProps({
  definition: { type: Object, default: () => approvalGatesDef },
  theme: { type: String, default: 'margin' },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['decision'])
const surface = ref(null)
const detail = ref(null)
const requests = ref([])
const selectedId = ref('')
const filter = ref('All')
const note = ref('')
const acknowledged = ref(false)
const notice = ref('Synthetic preview. Decisions stay in this browser; no external action runs.')
const labels = { pending: 'Awaiting decision', approved: 'Approved', rejected: 'Rejected', 'changes-requested': 'Changes requested' }

watch(() => props.definition, (definition) => {
  requests.value = definition.requests.map((request) => ({ ...request }))
  selectedId.value = requests.value[0]?.id || ''
  filter.value = 'All'
  notice.value = 'Synthetic preview. Decisions stay in this browser; no external action runs.'
}, { immediate: true })

const pendingCount = computed(() => requests.value.filter((request) => request.status === 'pending').length)
const visibleRequests = computed(() => requests.value.filter((request) =>
  filter.value === 'All' || (filter.value === 'Pending' ? request.status === 'pending' : request.status !== 'pending'),
))
watch(visibleRequests, (visible) => {
  if (!visible.some((request) => request.id === selectedId.value)) selectedId.value = visible[0]?.id || ''
})
const selected = computed(() => requests.value.find((request) => request.id === selectedId.value))
watch([selectedId, () => props.definition], () => {
  note.value = ''
  acknowledged.value = false
})
const canApprove = computed(() => Boolean(selected.value?.status === 'pending' &&
  selected.value.checks.every((check) => check.passed) && acknowledged.value))
const canReturn = computed(() => selected.value?.status === 'pending' && Boolean(note.value.trim()))

function decide(decision) {
  const request = selected.value
  if (!request || request.status !== 'pending') return
  if (decision === 'approved' ? !canApprove.value : !canReturn.value) return
  if (!['approved', 'rejected', 'changes-requested'].includes(decision)) return
  const reason = note.value.trim()
  request.status = decision
  request.note = reason
  acknowledged.value = false
  note.value = ''
  notice.value = `${labels[decision]}: ${request.title}. Preview recorded; no external action ran.`
  emit('decision', { id: request.id, revision: request.revision, decision, note: reason })
  nextTick(() => (detail.value || surface.value)?.focus())
}
</script>

<template>
  <section ref="surface" tabindex="-1" class="mg-ag" :data-theme="theme" aria-label="Approval gates">
    <header class="mg-ag__header">
      <div>
        <p class="mg-ag__eyebrow">{{ definition.meta.eyebrow }}</p>
        <h3>{{ definition.meta.title }}</h3>
        <p>{{ definition.meta.subtitle }}</p>
      </div>
      <div class="mg-ag__counter"><strong>{{ pendingCount }}</strong><span>need your sign-off</span></div>
    </header>
    <div class="mg-ag__toolbar">
      <div class="mg-ag__filters" role="group" aria-label="Filter decisions">
        <button v-for="item in ['All', 'Pending', 'Decided']" :key="item" type="button"
          :aria-pressed="filter === item" @click="filter = item">{{ item }}</button>
      </div>
      <span>Human approval · No auto-expire</span>
    </div>
    <div class="mg-ag__layout">
      <nav class="mg-ag__inbox" aria-label="Decision inbox">
        <button v-for="request in visibleRequests" :key="request.id" type="button" class="mg-ag__card"
          :class="{ 'is-selected': selectedId === request.id }" :aria-pressed="selectedId === request.id"
          @click="selectedId = request.id">
          <span class="mg-ag__card-meta">{{ request.source }} <span>{{ request.risk }} risk</span></span>
          <strong>{{ request.title }}</strong>
          <span>{{ request.summary }}</span>
          <span class="mg-ag__card-meta"><span class="mg-ag__status" :data-status="request.status">{{ labels[request.status] }}</span>{{ request.requestedAt }}</span>
        </button>
        <p v-if="!visibleRequests.length" class="mg-ag__empty">No decisions in this view. Choose All to see the inbox.</p>
      </nav>
      <article v-if="selected" ref="detail" tabindex="-1" class="mg-ag__detail" aria-label="Selected approval request">
        <div class="mg-ag__detail-top"><span class="mg-ag__eyebrow">Decision brief</span><span class="mg-ag__status" :data-status="selected.status">{{ labels[selected.status] }}</span></div>
        <h4>{{ selected.title }}</h4>
        <p class="mg-ag__muted">Requested by {{ selected.requestedBy }} · {{ selected.requestedAt }}</p>
        <dl class="mg-ag__scope">
          <dt>Target</dt><dd>{{ selected.target }}</dd>
          <dt>Exact action</dt><dd>{{ selected.action }}</dd>
          <dt>Consequence</dt><dd>{{ selected.consequence }}</dd>
          <dt>Revision</dt><dd><code>{{ selected.revision }}</code></dd>
        </dl>
        <details class="mg-ag__evidence"><summary>Inspect evidence · {{ selected.evidence.length }} records</summary>
          <ul><li v-for="item in selected.evidence" :key="item">{{ item }}</li></ul>
        </details>
        <ul class="mg-ag__checks" aria-label="Approval prerequisites">
          <li v-for="check in selected.checks" :key="check.label"><span :class="{ 'is-passed': check.passed }">{{ check.passed ? 'Passed' : 'Blocked' }}</span>{{ check.label }}</li>
        </ul>
        <form v-if="selected.status === 'pending'" class="mg-ag__form" @submit.prevent="decide('approved')"
          @keydown.esc="acknowledged = false">
          <label class="mg-ag__note">Decision note <span>(required to reject or ask for changes)</span>
            <textarea v-model="note" rows="3" placeholder="Explain what should happen next…" />
          </label>
          <label class="mg-ag__ack"><input v-model="acknowledged" type="checkbox" />
            <span>I reviewed the target, revision, and exact action above.</span>
          </label>
          <p class="mg-ag__hint">Approval requires every prerequisite and your confirmation. Reject or ask for changes with a reason.</p>
          <div class="mg-ag__actions">
            <button type="submit" class="mg-ag__approve" :disabled="!canApprove">Approve action</button>
            <button type="button" :disabled="!canReturn" @click="decide('changes-requested')">Ask for changes</button>
            <button type="button" :disabled="!canReturn" @click="decide('rejected')">Reject</button>
          </div>
        </form>
        <div v-else class="mg-ag__receipt"><strong>{{ labels[selected.status] }} · Decision recorded</strong>
          <p>{{ selected.note || 'No note supplied.' }}</p><span>This request is locked. A revised action needs a new approval request.</span>
        </div>
      </article>
    </div>
    <p class="mg-ag__notice" role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p>
  </section>
</template>
