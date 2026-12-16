<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

// Lightweight sidebar filter for the Margin docs. It reads the rendered
// VitePress sidebar, so entries added or reordered elsewhere show up automatically.
const route = useRoute()
const onMargin = computed(() => {
  const p = route.path.replace(/\.html$/, '')
  return p === '/margin' || p === '/margin/' || p.startsWith('/margin/')
})

const query = ref('')
const inputEl = ref<HTMLInputElement | null>(null)
const count = ref(0)
const active = ref(-1)
const searching = computed(() => normalize(query.value).length > 0)
let results: HTMLElement[] = []
let observer: MutationObserver | null = null
let applying = false

function normalize(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

function sidebar(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.VPSidebar')
}

// Match at the start of a word, so "graph" finds "Graphs" and "Dependency graph"
// but not "Typography". Multi-word queries must match every word.
function matchesLabel(label: string, q: string, tokens: string[]) {
  if (!label) return false
  // Whole query found at the start of a word (also covers multi-word queries).
  let i = label.indexOf(q)
  while (i !== -1) {
    if (i === 0 || !/[a-z0-9]/.test(label[i - 1])) return true
    i = label.indexOf(q, i + 1)
  }
  // Or every typed word starts a word in the label, in any order.
  if (tokens.length > 1) {
    const words = label.split(/[^a-z0-9]+/).filter(Boolean)
    return tokens.every((t) => words.some((w) => w.startsWith(t)))
  }
  return false
}

function labelOf(item: Element) {
  return item.querySelector(':scope > .item .text')?.textContent || ''
}

function childrenOf(item: Element): Element[] {
  const ul = item.querySelector(':scope > ul.items')
  if (!ul) return []
  return Array.from(ul.querySelectorAll(':scope > li > .VPSidebarItem'))
}

function clearMarks(sb: HTMLElement) {
  sb.classList.remove('mg-searching')
  sb.querySelectorAll('.mg-hide, .mg-open, .mg-kb-active').forEach((el) =>
    el.classList.remove('mg-hide', 'mg-open', 'mg-kb-active'),
  )
  results = []
  count.value = 0
  active.value = -1
}

// Returns true when the item (or a descendant) stays visible.
function visit(item: Element, ancestorMatched: boolean, q: string, tokens: string[]): boolean {
  const label = normalize(labelOf(item))
  const kids = childrenOf(item)
  const link = item.querySelector(':scope > .item a.link') as HTMLAnchorElement | null
  const selfMatch = matchesLabel(label, q, tokens)
  // A group whose own name matches (e.g. "Graphs") shows all of its entries.
  const showAll = ancestorMatched || (selfMatch && kids.length > 0)
  let kidVisible = false
  for (const k of kids) if (visit(k, showAll, q, tokens)) kidVisible = true

  let visible: boolean
  if (kids.length === 0) visible = ancestorMatched || selfMatch
  else visible = showAll || selfMatch || kidVisible

  item.classList.toggle('mg-hide', !visible)
  item.classList.toggle('mg-open', visible && kids.length > 0)
  if (visible && link && (kids.length === 0 || selfMatch || ancestorMatched)) {
    if (!results.includes(link)) results.push(link)
  }
  return visible
}

function apply() {
  const sb = sidebar()
  if (!sb) return
  applying = true
  try {
    const q = normalize(query.value)
    const prevActive = active.value >= 0 ? results[active.value] : null
    clearMarks(sb)
    if (!q || !onMargin.value) return
    sb.classList.add('mg-searching')
    const tokens = q.split(/\s+/).filter(Boolean)
    const groups = Array.from(sb.querySelectorAll(':scope > .nav > .group'))
    for (const g of groups) {
      const root = g.querySelector(':scope > .VPSidebarItem')
      const visible = root ? visit(root, false, q, tokens) : false
      g.classList.toggle('mg-hide', !visible)
    }
    count.value = results.length
    if (prevActive && results.includes(prevActive)) active.value = results.indexOf(prevActive)
    else active.value = results.length ? 0 : -1
    paintActive(false)
  } finally {
    // Let DOM mutations from our own class changes settle before observing again.
    requestAnimationFrame(() => { applying = false })
  }
}

function paintActive(scroll: boolean) {
  results.forEach((a, i) => a.closest('.VPSidebarItem')?.classList.toggle('mg-kb-active', i === active.value))
  if (scroll && active.value >= 0) results[active.value]?.scrollIntoView({ block: 'nearest' })
}

function scheduleApply() {
  nextTick(() => apply())
}

watch(query, scheduleApply)
watch(() => route.path, () => {
  // Sidebar re-renders on navigation; keep the query and re-filter.
  setTimeout(scheduleApply, 0)
  setTimeout(scheduleApply, 120)
})
watch(onMargin, scheduleApply)

function isEditable(t: EventTarget | null) {
  const el = t as HTMLElement | null
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

function focusSearch() {
  if (!onMargin.value) return
  const sb = sidebar()
  const mobile = window.matchMedia('(max-width: 59.99rem)').matches
  const open = () => {
    inputEl.value?.focus()
    inputEl.value?.select()
  }
  if (mobile && sb && !sb.classList.contains('open')) {
    const menu = document.querySelector<HTMLButtonElement>('.VPLocalNav .menu')
    menu?.click()
    setTimeout(open, 320)
  } else open()
}

function onGlobalKey(e: KeyboardEvent) {
  if (!onMargin.value) return
  const mod = (e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k'
  const slash = e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isEditable(e.target)
  if (mod || slash) {
    e.preventDefault()
    focusSearch()
  }
}

function go(link: HTMLAnchorElement) {
  const href = link.getAttribute('href')
  if (!href) return
  link.click()
}

function onInputKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    if (query.value) {
      query.value = ''
    } else {
      inputEl.value?.blur()
    }
    return
  }
  if (!searching.value || !results.length) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    active.value = (active.value + 1) % results.length
    paintActive(true)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    active.value = (active.value - 1 + results.length) % results.length
    paintActive(true)
  } else if (e.key === 'Enter') {
    const link = results[active.value] as HTMLAnchorElement | undefined
    if (link) {
      e.preventDefault()
      go(link)
    }
  }
}

function clear() {
  query.value = ''
  inputEl.value?.focus()
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKey)
  const sb = sidebar()
  if (sb) {
    observer = new MutationObserver(() => {
      if (applying || !searching.value) return
      scheduleApply()
    })
    observer.observe(sb, { childList: true, subtree: true })
  }
  scheduleApply()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKey)
  observer?.disconnect()
  const sb = sidebar()
  if (sb) clearMarks(sb)
})

const statusText = computed(() => {
  if (!searching.value) return ''
  if (count.value === 0) return 'No results'
  return count.value === 1 ? '1 result' : count.value + ' results'
})
</script>

<template>
  <div v-if="onMargin" class="mg-side-search" role="search">
    <label class="mg-side-search__label" for="mg-side-search-input">Search Margin docs</label>
    <div class="mg-side-search__field">
      <svg class="mg-side-search__icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input
        id="mg-side-search-input"
        ref="inputEl"
        v-model="query"
        type="search"
        class="mg-side-search__input"
        placeholder="Search…"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        aria-controls="VPSidebarNav"
        @keydown="onInputKey"
      />
      <button
        v-if="query"
        type="button"
        class="mg-side-search__clear"
        aria-label="Clear search"
        @click="clear"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
      <span v-else class="mg-side-search__keys" aria-hidden="true"><kbd>/</kbd></span>
    </div>
    <p class="mg-side-search__status" :class="{ 'is-empty': searching && count === 0 }" aria-live="polite" role="status">
      <template v-if="searching && count === 0">No results for “{{ query.trim() }}”</template>
      <template v-else>{{ statusText }}</template>
    </p>
  </div>
</template>
