<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {onBeforeUnmount, ref, useId, watch} from 'vue'
import hoverCardDef from './hover-card.json'

const props = defineProps({
  definition: { type: Object, default: () => hoverCardDef },
  theme: { type: String, default: 'margin' },
  openDelay: { type: Number, default: 180 },
  closeDelay: { type: Number, default: 220 },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['open'])
const instanceId = useId()
const activeId = ref(null)
let openTimer
let closeTimer

function panelId(id) {
  return `${instanceId}-preview-${id}`
}
function clearTimers() {
  clearTimeout(openTimer)
  clearTimeout(closeTimer)
}
function show(id) {
  clearTimers()
  activeId.value = id
}
function enter(event, id) {
  if (event.pointerType !== 'mouse') return
  clearTimers()
  openTimer = setTimeout(() => show(id), Math.max(0, props.openDelay))
}
function leave(event) {
  clearTimers()
  if (event.currentTarget.contains(document.activeElement)) return
  closeTimer = setTimeout(() => { activeId.value = null }, Math.max(0, props.closeDelay))
}
function blur(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) dismiss()
}
function dismiss() {
  clearTimers()
  activeId.value = null
}
function closeFromPanel(event) {
  // Restore focus before closing so the focus handler cannot reopen the card.
  event.currentTarget.closest('.mg-hc__item').querySelector('.mg-hc__trigger').focus()
  dismiss()
}
function openPullRequest(pr) {
  emit('open', { id: pr.id, repository: pr.repository, number: pr.number })
}
watch(() => props.definition, dismiss)
onBeforeUnmount(clearTimers)
</script>

<template>
  <section ref="root" class="mg-hc" :data-theme="theme" aria-label="Pull request previews">
    <header class="mg-hc__header">
      <div>
        <p class="mg-hc__eyebrow">Relay · GitHub / PR Auto-Pilot</p>
        <h3>{{ definition.title }}</h3>
        <p>{{ definition.subtitle }}</p>
      </div>
      <span class="mg-hc__badge">{{ definition.pullRequests.length }} related PRs</span>
    </header>
    <p class="mg-hc__hint">Hover, focus, or tap a PR chip to inspect its context.</p>
    <div class="mg-hc__list">
      <div v-for="pr in definition.pullRequests" :key="pr.id" class="mg-hc__item"
        @pointerenter="enter($event, pr.id)" @pointerleave="leave"
        @focusout="blur" @keydown.esc.stop.prevent="closeFromPanel">
        <button type="button" class="mg-hc__trigger"
          :aria-expanded="activeId === pr.id" :aria-controls="panelId(pr.id)"
          @focus="show(pr.id)" @click="show(pr.id)">
          <span aria-hidden="true">⑂</span> {{ pr.repository }}#{{ pr.number }}
          <span class="mg-hc__state">{{ pr.state }}</span>
        </button>
        <section v-show="activeId === pr.id" :id="panelId(pr.id)" class="mg-hc__preview"
          role="region" :aria-labelledby="`${panelId(pr.id)}-title`">
          <div class="mg-hc__preview-top">
            <span class="mg-hc__eyebrow">{{ pr.repository }} · #{{ pr.number }} · {{ pr.state }}</span>
            <button type="button" class="mg-hc__close" aria-label="Close PR preview" @click="closeFromPanel">×</button>
          </div>
          <h4 :id="`${panelId(pr.id)}-title`">{{ pr.title }}</h4>
          <p class="mg-hc__byline">{{ pr.author }} · Updated {{ pr.updated }}</p>
          <p>{{ pr.summary }}</p>
          <div class="mg-hc__branch"><code>{{ pr.branch }}</code><span>→ {{ pr.base }}</span></div>
          <dl class="mg-hc__facts">
            <div><dt>Review</dt><dd>{{ pr.approvals }} approvals · {{ pr.unresolvedNotes }} unresolved {{ pr.unresolvedNotes === 1 ? 'note' : 'notes' }}</dd></div>
            <div><dt>Worktree</dt><dd>{{ pr.worktree }}</dd></div>
            <div><dt>Changes</dt><dd><span class="mg-hc__added">+{{ pr.additions }}</span> / −{{ pr.deletions }} lines</dd></div>
          </dl>
          <ul class="mg-hc__checks" aria-label="CI checks">
            <li v-for="check in pr.checks" :key="check.name">
              <span>{{ check.name }}</span><strong :data-state="check.state">{{ check.state }}</strong>
            </li>
          </ul>
          <button type="button" class="mg-hc__action" @click="openPullRequest(pr)">Open in Relay <span aria-hidden="true">↗</span></button>
        </section>
      </div>
    </div>
    <p v-if="!definition.pullRequests.length" class="mg-hc__hint">No related pull requests yet.</p>
    <footer class="mg-hc__footer">Synthetic PR data · Escape dismisses the preview · No changes are made to GitHub.</footer>
  </section>
</template>
