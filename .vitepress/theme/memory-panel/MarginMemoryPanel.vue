<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, nextTick, ref, watch} from 'vue'
import memoryPanelDef from './memory-panel.json'

const props = defineProps({
  definition: { type: Object, default: () => memoryPanelDef },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['change', 'refresh'])
const items = ref([])
const query = ref('')
const scope = ref('All')
const selectedId = ref('')
const draft = ref('')
const removed = ref(null)
const searchInput = ref(null)
const notice = ref('Synthetic memory. Changes stay in this preview.')
const scopes = ['All', 'Durable facts', 'Transient hints', 'Pinned']

watch(
  () => props.definition,
  (definition) => {
    items.value = definition.memory.items.map((item) => ({ ...item }))
    query.value = ''
    scope.value = 'All'
    removed.value = null
    notice.value = 'Synthetic memory. Changes stay in this preview.'
  },
  { immediate: true, deep: true },
)

const visibleItems = computed(() =>
  items.value.filter((item) => {
    const matchesScope =
      scope.value === 'All' ||
      (scope.value === 'Pinned' ? item.pinned : item.group === scope.value)
    return (
      matchesScope &&
      `${item.title} ${item.value} ${item.source}`
        .toLowerCase()
        .includes(query.value.trim().toLowerCase())
    )
  }),
)
watch(
  visibleItems,
  (visible) => {
    if (!visible.some((item) => item.id === selectedId.value))
      selectedId.value = visible[0]?.id || ''
  },
  { immediate: true },
)
const selected = computed(
  () => items.value.find((item) => item.id === selectedId.value) || null,
)
watch(
  selected,
  (item) => {
    draft.value = item?.value || ''
  },
  { immediate: true },
)
const canSave = computed(() =>
  Boolean(
    selected.value &&
    draft.value.trim() &&
    draft.value.trim() !== selected.value.value,
  ),
)
const pinnedCount = computed(
  () => items.value.filter((item) => item.pinned).length,
)
function clearFilters() {
  query.value = ''
  scope.value = 'All'
}
function changed(action, id) {
  emit('change', {
    action,
    id,
    items: items.value.map((item) => ({ ...item })),
  })
}
function save() {
  if (!canSave.value) return
  const item = selected.value
  item.value = draft.value.trim()
  item.reviewed = true
  notice.value = `Saved “${item.title}” for the next session.`
  changed('edit', item.id)
}
async function pin() {
  const item = selected.value
  if (!item) return
  item.pinned = !item.pinned
  notice.value = `${item.pinned ? 'Pinned' : 'Unpinned'} “${item.title}”. Retention is unchanged.`
  changed('pin', item.id)
  await nextTick()
  if (!selected.value) searchInput.value?.focus()
}
async function forget() {
  const item = selected.value
  if (!item) return
  removed.value = { item: { ...item }, index: items.value.indexOf(item) }
  items.value = items.value.filter((entry) => entry.id !== item.id)
  notice.value = `Forgot “${item.title}”. Undo is available until the next removal.`
  changed('forget', item.id)
  await nextTick()
  searchInput.value?.focus()
}
async function undo() {
  if (!removed.value) return
  const { item, index } = removed.value
  items.value.splice(index, 0, item)
  query.value = ''
  scope.value = 'All'
  selectedId.value = item.id
  removed.value = null
  notice.value = `Restored “${item.title}”.`
  changed('undo', item.id)
  await nextTick()
  searchInput.value?.focus()
}
function refresh() {
  if (!selected.value) return
  emit('refresh', { id: selected.value.id, source: selected.value.source })
  notice.value = `Refresh requested for “${selected.value.title}”. Connect a source handler to fetch new evidence.`
}
</script>

<template>
  <section ref="root" class="mg-mem" aria-label="Memory panel">
    <header class="mg-mem__header">
      <div>
        <p class="mg-mem__eyebrow">Relay · AI / Memory</p>
        <h3>{{ definition.memory.title }}</h3>
        <p>{{ definition.memory.subtitle }}</p>
      </div>
      <span class="mg-mem__badge">Synthetic · local preview</span>
    </header>
    <div class="mg-mem__summary" aria-label="Memory summary">
      <div>
        <strong>{{ items.length }}</strong><span>carried forward</span>
      </div>
      <div>
        <strong>{{ pinnedCount }}</strong><span>pinned for visibility</span>
      </div>
      <div>
        <strong>{{ definition.memory.workspace }}</strong><span
          >workspace scope</span
        >
      </div>
    </div>
    <div class="mg-mem__toolbar">
      <label class="mg-mem__search"
        ><span>Search memory</span
        ><input
          ref="searchInput"
          v-model="query"
          type="search"
          placeholder="Fact, hint, or source"
      /></label>
      <div class="mg-mem__filters" role="group" aria-label="Memory groups">
        <button
          v-for="group in scopes"
          :key="group"
          type="button"
          :aria-pressed="scope === group"
          @click="scope = group"
        >
          {{ group }}
        </button>
      </div>
    </div>
    <div class="mg-mem__layout">
      <div class="mg-mem__rail" aria-label="Remembered items">
        <button
          v-for="item in visibleItems"
          :key="item.id"
          type="button"
          class="mg-mem__item"
          :aria-pressed="selectedId === item.id"
          @click="selectedId = item.id"
        >
          <span class="mg-mem__item-meta"
            >{{ item.group }}<span v-if="item.pinned"> · Pinned</span></span
          >
          <strong>{{ item.title }}</strong><span>{{ item.value }}</span>
          <small
            >{{ item.reviewed ? 'Reviewed locally' : 'Needs review' }} ·
            {{ item.retention }}</small
          >
        </button>
        <div v-if="!visibleItems.length" class="mg-mem__empty">
          <strong>{{
            items.length ? 'No matching memories' : 'Nothing carried forward'
          }}</strong>
          <p>
            Choose All or clear the search to widen this view. Undo can restore
            the last forgotten item.
          </p>
          <button type="button" @click="clearFilters">Clear filters</button>
        </div>
      </div>
      <section
        v-if="selected"
        class="mg-mem__detail"
        aria-label="Memory details"
      >
        <p class="mg-mem__eyebrow">
          {{ selected.group }} · {{ selected.pinned ? 'Pinned' : 'Unpinned' }}
        </p>
        <h4>{{ selected.title }}</h4>
        <dl>
          <div>
            <dt>Source</dt>
            <dd>{{ selected.source }}</dd>
          </div>
          <div>
            <dt>Captured</dt>
            <dd>{{ selected.capturedAt }}</dd>
          </div>
          <div>
            <dt>Carry forward</dt>
            <dd>{{ selected.retention }}</dd>
          </div>
          <div>
            <dt>Why it matters</dt>
            <dd>{{ selected.reason }}</dd>
          </div>
        </dl>
        <form
          @submit.prevent="save"
          @keydown.esc.prevent="draft = selected.value"
        >
          <label class="mg-mem__editor"
            ><span>Remembered context</span
            ><textarea v-model="draft" rows="4" required />
          </label>
          <p class="mg-mem__hint">
            {{
              draft.trim()
                ? 'Review this context before the next run.'
                : 'Context cannot be empty.'
            }}
          </p>
          <div class="mg-mem__actions">
            <button class="mg-mem__primary" type="submit" :disabled="!canSave">
              Save context</button
            ><button type="button" :aria-pressed="selected.pinned" @click="pin">
              {{ selected.pinned ? 'Unpin' : 'Pin' }}
            </button>
          </div>
        </form>
        <div class="mg-mem__actions">
          <button type="button" @click="refresh">Refresh from source</button
          ><button type="button" @click="forget">Forget memory</button>
        </div>
      </section>
      <section
        v-else
        class="mg-mem__detail mg-mem__empty"
        aria-label="Memory details"
      >
        <h4>Select a memory</h4>
        <p>Its source, retention, and editable context appear here.</p>
      </section>
    </div>
    <footer class="mg-mem__footer">
      <p role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p>
      <button v-if="removed" type="button" @click="undo">Undo forget</button>
    </footer>
  </section>
</template>
