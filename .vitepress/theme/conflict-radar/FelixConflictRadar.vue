<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import radarDef from './conflict-radar.json'

const props = defineProps({ definition: { type: Object, default: () => radarDef } })
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['select', 'action'])
const risk = ref('all')
const staleOnly = ref(false)
const query = ref('')
const selectedId = ref('')
const notice = ref('Synthetic preview. Recovery actions emit requests only.')
const pairs = computed(() => props.definition.radar.pairs)
const staleCount = computed(() => pairs.value.filter(isStale).length)
const highCount = computed(() => pairs.value.filter(pair => pair.risk === 'high').length)
function isStale(pair) { return pair.ageHours >= props.definition.radar.staleAfterHours }
const visiblePairs = computed(() => pairs.value.filter(pair =>
  (risk.value === 'all' || pair.risk === risk.value) &&
  (!staleOnly.value || isStale(pair)) &&
  [pair.branch, pair.competingBranch, pair.worktree, ...pair.files.map(file => file.path)]
    .some(text => text.toLowerCase().includes(query.value.trim().toLowerCase())),
))
watch(visiblePairs, next => {
  if (!next.some(pair => pair.id === selectedId.value)) selectedId.value = next[0]?.id || ''
}, { immediate: true })
const selected = computed(() => visiblePairs.value.find(pair => pair.id === selectedId.value))
function select(pair) {
  selectedId.value = pair.id
  emit('select', { pairId: pair.id })
}
function requestAction(action) {
  if (!selected.value) return
  const pair = selected.value
  notice.value = `${action === 'inspect' ? 'Diff review' : 'Recovery review'} requested for ${pair.branch}. No Git operation was run.`
  emit('action', { action, pairId: pair.id, branch: pair.branch, baseBranch: props.definition.radar.baseBranch, files: pair.files.map(file => file.path) })
}
function resetFilters() { risk.value = 'all'; staleOnly.value = false; query.value = '' }
</script>

<template>
  <section ref="root" class="mg-cr" aria-label="Conflict radar">
    <header class="mg-cr__header">
      <div><p class="mg-cr__eyebrow">Relay · GitHub / Merge conflicts</p><h3>Conflict radar</h3><p>Spot risky drift before a merge fails.</p></div>
      <span class="mg-cr__snapshot">{{ definition.radar.snapshot }}</span>
    </header>
    <div class="mg-cr__metrics" aria-label="Repository pressure">
      <div><strong>{{ pairs.length }}</strong><span>competing branch pairs</span></div>
      <div><strong>{{ highCount }}</strong><span>high pressure</span></div>
      <div><strong>{{ staleCount }}</strong><span>stale worktrees · ≥ {{ definition.radar.staleAfterHours }}h</span></div>
    </div>
    <div class="mg-cr__toolbar">
      <label>Find branch or file<input v-model="query" type="search" placeholder="renderer/styles.css" /></label>
      <label>Merge pressure<select v-model="risk"><option value="all">All pressure</option><option value="high">High</option><option value="watch">Watch</option><option value="low">Low</option></select></label>
      <label class="mg-cr__check"><input v-model="staleOnly" type="checkbox" />Stale only</label>
    </div>
    <p class="mg-cr__count" role="status">{{ visiblePairs.length }} of {{ pairs.length }} pairs shown · {{ definition.radar.repository }} → {{ definition.radar.baseBranch }}</p>
    <div class="mg-cr__layout">
      <div class="mg-cr__rail" aria-label="Competing branches">
        <button v-for="pair in visiblePairs" :key="pair.id" type="button" class="mg-cr__pair" :aria-pressed="selectedId === pair.id" @click="select(pair)">
          <span class="mg-cr__pair-top"><span class="mg-cr__badge" :data-risk="pair.risk">{{ pair.risk }} pressure</span><span>{{ pair.files.length }} shared files</span></span>
          <strong>{{ pair.branch }}</strong><span class="mg-cr__versus">competes with {{ pair.competingBranch }}</span>
          <span>{{ pair.behind }} commits behind · {{ pair.ageHours }}h since sync<span v-if="isStale(pair)"> · Stale</span></span>
        </button>
        <div v-if="!visiblePairs.length" class="mg-cr__empty"><h4>No matching branch pairs</h4><p>Try another file or clear the filters. An empty result does not certify merge safety.</p><button type="button" @click="resetFilters">Clear filters</button></div>
      </div>
      <section v-if="selected" class="mg-cr__detail" aria-label="Selected conflict detail">
        <p class="mg-cr__eyebrow">Hot spot / {{ selected.risk }} pressure</p>
        <h4>{{ selected.branch }}</h4><p>{{ selected.summary }}</p>
        <dl><div><dt>Worktree</dt><dd>{{ selected.worktree }}</dd></div><div><dt>Owner</dt><dd>{{ selected.owner }}</dd></div></dl>
        <h4>Shared files</h4>
        <ul class="mg-cr__files"><li v-for="file in selected.files" :key="file.path"><code>{{ file.path }}</code><p>{{ file.detail }}</p></li></ul>
        <div class="mg-cr__recovery"><h4>Suggested path</h4><p>{{ selected.recovery }}</p></div>
        <div class="mg-cr__actions"><button type="button" @click="requestAction('inspect')">Open diff request</button><button type="button" @click="requestAction('recover')">Review recovery</button></div>
      </section>
    </div>
    <p class="mg-cr__notice" role="status">{{ notice }}</p>
    <p class="mg-cr__footnote">Shared files indicate merge pressure, not confirmed conflicts. Refresh Git evidence before acting.</p>
  </section>
</template>
