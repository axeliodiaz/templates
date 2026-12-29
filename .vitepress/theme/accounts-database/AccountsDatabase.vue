<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import fixture from './accounts-database.json'

const props = defineProps({
  theme: { type: String, default: 'margin' },
  loading: { type: Boolean, default: false },
  empty: { type: Boolean, default: false },
  workspace: { type: String, default: fixture.workspace },
  accounts: { type: Array, default: () => fixture.accounts },
})

const emit = defineEmits(['open', 'navigate'])

const SIGNAL = {
  hiring: { label: 'Hiring surge', tone: 'hiring' },
  funding: { label: 'New funding', tone: 'funding' },
  launch: { label: 'Product launch', tone: 'launch' },
  market: { label: 'New market', tone: 'market' },
  growth: { label: 'Team growth', tone: 'growth' },
  leadership: { label: 'New leadership', tone: 'leadership' },
}

const companyId = ref(fixture.companies[0].id)
const companyOpen = ref(false)
const filterOpen = ref(false)
const signalFilters = ref([])
const countryFilters = ref([])
const sortKey = ref('foundHours')
const sortDir = ref('asc')
const page = ref(1)
const activeIndex = ref(0)
const selectedIds = ref([])
const tabs = ref([])
const activeTab = ref(null)
const workOpen = ref(true)
const sidebarOpen = ref(true)
const searchOpen = ref(false)
const shellQuery = ref('')
const notice = ref('')
const liveAccounts = ref([])
const root = ref(null)
const tableBody = ref(null)
const reduced = ref(false)
let liveTimer

const companies = fixture.companies
const company = computed(() => companies.find((c) => c.id === companyId.value) || companies[0])

function displayName(account) {
  return account.name?.trim() || 'Untitled account'
}
function mark(account) {
  return (account.name?.trim() || '?').slice(0, 1).toUpperCase()
}
function signalOf(account) {
  return SIGNAL[account.signal] || { label: account.signal || 'Unknown', tone: 'unknown' }
}
function fitOf(account) {
  const n = Number(account.fit)
  if (!Number.isFinite(n)) return null
  return Math.max(0, Math.min(100, Math.round(n)))
}
function foundLabel(hours) {
  if (hours == null || Number.isNaN(Number(hours))) return '—'
  const h = Number(hours)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}
function num(value) {
  if (value == null || value === '') return '—'
  return Number(value).toLocaleString('en-US')
}
function growth(value) {
  if (value == null || value === '') return '—'
  const n = Number(value)
  return `${n > 0 ? '+' : ''}${n}% in 90 days`
}

const source = computed(() =>
  [...liveAccounts.value, ...props.accounts].filter((account) => !account.company || account.company === companyId.value),
)

const countries = computed(() => [...new Set(source.value.map((a) => a.country).filter(Boolean))].sort())
const signals = computed(() => Object.entries(SIGNAL).map(([id, meta]) => ({ id, label: meta.label })))

const filtered = computed(() => {
  if (props.empty) return []
  let list = source.value.slice()
  if (signalFilters.value.length) list = list.filter((a) => signalFilters.value.includes(a.signal))
  if (countryFilters.value.length) list = list.filter((a) => countryFilters.value.includes(a.country))
  const dir = sortDir.value === 'asc' ? 1 : -1
  list.sort((a, b) => {
    const av = sortKey.value === 'name' ? displayName(a) : a[sortKey.value]
    const bv = sortKey.value === 'name' ? displayName(b) : b[sortKey.value]
    if (av == null && bv == null) return 0
    if (av == null) return 1
    if (bv == null) return -1
    if (typeof av === 'string') return av.localeCompare(bv) * dir
    return (av - bv) * dir
  })
  return list
})

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / fixture.pageSize)))
const pageRows = computed(() => {
  const start = (page.value - 1) * fixture.pageSize
  return filtered.value.slice(start, start + fixture.pageSize)
})
const rangeLabel = computed(() => {
  if (!filtered.value.length) return '0 of 0 accounts'
  const start = (page.value - 1) * fixture.pageSize + 1
  const end = Math.min(filtered.value.length, page.value * fixture.pageSize)
  return `${start}–${end} of ${filtered.value.length} accounts`
})
const filterLabel = computed(() => {
  const n = signalFilters.value.length + countryFilters.value.length
  return n ? `Filter, ${n} selected` : 'Filter'
})
const openAccount = computed(() => {
  const tab = tabs.value.find((t) => t.id === activeTab.value)
  return tab ? source.value.find((a) => a.id === tab.accountId) || tab.account : null
})

watch(filtered, () => {
  if (page.value > pageCount.value) page.value = pageCount.value
  activeIndex.value = 0
})

function announce(text) {
  notice.value = text
}

function toggleSort(key) {
  if (sortKey.value === key) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else {
    sortKey.value = key
    sortDir.value = key === 'foundHours' ? 'asc' : 'desc'
  }
  announce(`Sorted by ${key}, ${sortDir.value === 'asc' ? 'ascending' : 'descending'}`)
}

function ariaSort(key) {
  if (sortKey.value !== key) return 'none'
  return sortDir.value === 'asc' ? 'ascending' : 'descending'
}

function openRow(account) {
  const existing = tabs.value.find((t) => t.accountId === account.id && t.name === displayName(account))
  if (existing) activeTab.value = existing.id
  else {
    const tab = { id: `tab-${account.id}-${tabs.value.length}`, accountId: account.id, name: displayName(account), account }
    tabs.value = [...tabs.value, tab]
    activeTab.value = tab.id
  }
  workOpen.value = true
  selectedIds.value = [account.id]
  emit('open', account)
  announce(`Opened ${displayName(account)}`)
}

function closeTab(id) {
  const idx = tabs.value.findIndex((t) => t.id === id)
  tabs.value = tabs.value.filter((t) => t.id !== id)
  if (!tabs.value.length) {
    activeTab.value = null
    announce('No account open')
    return
  }
  if (activeTab.value === id) activeTab.value = tabs.value[Math.max(0, idx - 1)].id
}

function foldWork() {
  workOpen.value = false
}

function toggleFilter(list, value, setter) {
  setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  page.value = 1
}

function clearFilters() {
  signalFilters.value = []
  countryFilters.value = []
}

function onTableKey(event) {
  if (!pageRows.value.length) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = Math.min(pageRows.value.length - 1, activeIndex.value + 1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = Math.max(0, activeIndex.value - 1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    activeIndex.value = 0
  } else if (event.key === 'End') {
    event.preventDefault()
    activeIndex.value = pageRows.value.length - 1
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    openRow(pageRows.value[activeIndex.value])
  }
}

function onDocClick(event) {
  if (!root.value?.contains(event.target)) {
    companyOpen.value = false
    filterOpen.value = false
    searchOpen.value = false
  }
}

function onKey(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchOpen.value = true
  }
  if (event.key === 'Escape') {
    searchOpen.value = false
    companyOpen.value = false
    filterOpen.value = false
  }
}

function addLiveAccount() {
  if (liveAccounts.value.length) return
  liveAccounts.value = [
    {
      id: 'live-northwind',
      name: 'Northwind Analytics',
      country: 'United States',
      signal: 'hiring',
      people: 64,
      growth: 28,
      foundHours: 0,
      fit: 90,
      company: 'northline',
      domain: 'northwind.example',
      industry: 'Analytics',
      founded: 2022,
      stage: 'Seed',
      finding: 'The research agent just found a hiring surge on the analytics team.',
    },
  ]
  announce('Research agent added Northwind Analytics')
}

onMounted(() => {
  reduced.value = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  document.addEventListener('click', onDocClick)
  window.addEventListener('keydown', onKey)
  if (!reduced.value) liveTimer = window.setTimeout(addLiveAccount, 8000)
})
onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  window.removeEventListener('keydown', onKey)
  if (liveTimer) window.clearTimeout(liveTimer)
})

const initials = computed(() =>
  fixture.user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2),
)
</script>

<template>
  <div class="ui-adb-shell">
  <div
    ref="root"
    class="ui-adb"
    :class="[`ui-adb--${theme}`, { 'is-reduced': reduced, 'is-work-folded': !workOpen, 'is-sidebar-collapsed': !sidebarOpen }]"
  >
    <aside class="ui-adb__sidebar" :aria-hidden="!sidebarOpen" aria-label="Research workspace">
      <div class="ui-adb__brand">
        <span class="ui-adb__mark" aria-hidden="true">{{ workspace.slice(0, 1) }}</span>
        <strong>{{ workspace }}</strong>
        <button type="button" class="ui-adb__icon" aria-label="Collapse sidebar" @click="sidebarOpen = false">⟨</button>
      </div>
      <button type="button" class="ui-adb__search" @click="searchOpen = true">Search… <kbd>⌘K</kbd></button>
      <p class="ui-adb__side-label">Research agent</p>
      <nav aria-label="Database">
        <button
          v-for="item in fixture.nav"
          :key="item"
          type="button"
          class="ui-adb__nav"
          :aria-current="item === 'Accounts' ? 'page' : undefined"
          @click="emit('navigate', item); announce(`Navigate: ${item}`)"
        >
          {{ item }}
        </button>
      </nav>
      <div class="ui-adb__user">
        <span class="ui-adb__avatar" aria-hidden="true">{{ initials }}</span>
        <span>{{ fixture.user.name }}</span>
      </div>
    </aside>

    <section class="ui-adb__main" aria-labelledby="adb-title">
      <header class="ui-adb__top">
        <button
          v-if="!sidebarOpen"
          type="button"
          class="ui-adb__icon"
          aria-label="Open sidebar"
          @click="sidebarOpen = true"
        >
          ☰
        </button>
        <nav class="ui-adb__crumbs" aria-label="Breadcrumb">
          <span>Accounts</span><span aria-hidden="true">/</span><span>Database</span>
        </nav>
        <h2 id="adb-title" class="visually-hidden">Accounts database</h2>
        <div class="ui-adb__tools">
          <div class="ui-adb__menu">
            <button type="button" class="ui-adb__company" :aria-expanded="companyOpen" aria-haspopup="listbox" @click="companyOpen = !companyOpen">
              <span class="ui-adb__mark" aria-hidden="true">{{ company.mark }}</span>
              {{ company.name }}
            </button>
            <ul v-if="companyOpen" class="ui-adb__popover" role="listbox" aria-label="Company">
              <li v-for="item in companies" :key="item.id">
                <button type="button" role="option" :aria-selected="item.id === companyId" @click="companyId = item.id; companyOpen = false; page = 1; announce(`Company ${item.name}`)">
                  <span class="ui-adb__mark" aria-hidden="true">{{ item.mark }}</span>
                  {{ item.name }}
                </button>
              </li>
            </ul>
          </div>
          <div class="ui-adb__menu">
            <button type="button" class="ui-adb__filter" :aria-expanded="filterOpen" :aria-label="filterLabel" @click="filterOpen = !filterOpen">Filter</button>
            <div v-if="filterOpen" class="ui-adb__popover ui-adb__filters" role="group" aria-label="Filters">
              <div class="ui-adb__filter-head">
                <strong>Filter</strong>
                <button type="button" @click="clearFilters">Clear all</button>
              </div>
              <p>Signal</p>
              <label v-for="item in signals" :key="item.id">
                <input type="checkbox" :checked="signalFilters.includes(item.id)" @change="toggleFilter(signalFilters, item.id, (v) => signalFilters = v)" />
                {{ item.label }}
              </label>
              <p>Country</p>
              <label v-for="item in countries" :key="item">
                <input type="checkbox" :checked="countryFilters.includes(item)" @change="toggleFilter(countryFilters, item, (v) => countryFilters = v)" />
                {{ item }}
              </label>
            </div>
          </div>
        </div>
      </header>

      <p class="ui-adb__status" role="status">{{ notice }}</p>

      <div v-if="loading" class="ui-adb__loading" aria-busy="true" aria-label="Loading accounts">
        <div v-for="n in 8" :key="n" class="ui-adb__skel"></div>
      </div>
      <div v-else-if="empty || !filtered.length" class="ui-adb__empty">
        <p>No accounts yet</p>
        <p>The research agent will add companies here as it finds them.</p>
      </div>
      <div v-else class="ui-adb__table-wrap">
        <table class="ui-adb__table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col" :aria-sort="ariaSort('name')">
                <button type="button" @click="toggleSort('name')">Company</button>
              </th>
              <th scope="col" :aria-sort="ariaSort('signal')">
                <button type="button" @click="toggleSort('signal')">Signal</button>
              </th>
              <th scope="col" :aria-sort="ariaSort('people')">
                <button type="button" @click="toggleSort('people')">People</button>
              </th>
              <th scope="col" class="ui-adb__found" :aria-sort="ariaSort('foundHours')">
                <button type="button" @click="toggleSort('foundHours')">Found</button>
              </th>
              <th scope="col" :aria-sort="ariaSort('fit')">
                <button type="button" @click="toggleSort('fit')">Fit</button>
              </th>
            </tr>
          </thead>
          <tbody
            ref="tableBody"
            tabindex="0"
            aria-label="Accounts"
            @keydown="onTableKey"
          >
            <tr
              v-for="(account, index) in pageRows"
              :key="`${account.id}-${index}`"
              :class="{ 'is-active': index === activeIndex, 'is-selected': selectedIds.includes(account.id) }"
              @click="activeIndex = index; openRow(account)"
            >
              <td>{{ (page - 1) * fixture.pageSize + index + 1 }}</td>
              <td>
                <span class="ui-adb__logo" aria-hidden="true">{{ mark(account) }}</span>
                <span class="ui-adb__name" dir="auto" :title="displayName(account)">{{ displayName(account) }}</span>
                <span class="ui-adb__country">{{ account.country || '—' }}</span>
              </td>
              <td>
                <span class="ui-adb__tag" :data-tone="signalOf(account).tone">{{ signalOf(account).label }}</span>
              </td>
              <td>
                <strong>{{ num(account.people) }}</strong>
                <span>{{ growth(account.growth) }}</span>
              </td>
              <td class="ui-adb__found">{{ foundLabel(account.foundHours) }}</td>
              <td>
                <span
                  class="ui-adb__fit"
                  :style="{ '--fit': `${fitOf(account) ?? 0}%` }"
                  :aria-label="fitOf(account) == null ? 'Fit unavailable' : `Fit ${fitOf(account)} of 100`"
                >
                  {{ fitOf(account) ?? '—' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <nav class="ui-adb__pager" aria-label="Pages">
        <p aria-live="polite">{{ rangeLabel }} · Page {{ page }} of {{ pageCount }}</p>
        <button type="button" aria-label="Previous page" :disabled="page <= 1" @click="page -= 1">Previous</button>
        <button type="button" aria-label="Next page" :disabled="page >= pageCount" @click="page += 1">Next</button>
      </nav>
    </section>

    <aside v-if="workOpen" class="ui-adb__work" aria-label="Account">
      <div class="ui-adb__tabs" role="tablist" aria-label="Open accounts">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="tab.id === activeTab"
          @click="activeTab = tab.id"
        >
          {{ tab.name }}
          <span
            role="button"
            tabindex="0"
            :aria-label="`Close ${tab.name}`"
            @click.stop="closeTab(tab.id)"
            @keydown.enter.stop.prevent="closeTab(tab.id)"
          >×</span>
        </button>
        <button type="button" class="ui-adb__icon" aria-label="Close account" @click="tabs = []; activeTab = null">×</button>
      </div>

      <div v-if="!tabs.length" class="ui-adb__empty">
        <p>No account open</p>
        <p>Pick a row to see what the agent found, the company's details and its activity.</p>
        <button type="button" class="ui-adb__primary" @click="foldWork">Fold away</button>
      </div>
      <div v-else-if="openAccount" class="ui-adb__detail">
        <p class="ui-adb__eyebrow">{{ openAccount.industry || 'Unknown industry' }} · {{ openAccount.country || '—' }}</p>
        <h3 dir="auto">{{ displayName(openAccount) }}</h3>
        <p>
          <span class="ui-adb__tag" :data-tone="signalOf(openAccount).tone">{{ signalOf(openAccount).label }}</span>
          <span class="ui-adb__fit" :aria-label="`Fit ${fitOf(openAccount) ?? 0} of 100`">{{ fitOf(openAccount) ?? '—' }}</span>
        </p>
        <p>{{ (fitOf(openAccount) ?? 0) >= 80 ? 'Strong fit' : 'Review fit' }} · Research agent · {{ foundLabel(openAccount.foundHours) }}</p>
        <p>{{ openAccount.finding }}</p>
        <dl>
          <div><dt>Website</dt><dd>{{ openAccount.domain || '—' }}</dd></div>
          <div><dt>Industry</dt><dd>{{ openAccount.industry || '—' }}</dd></div>
          <div><dt>Headquarters</dt><dd>{{ openAccount.country || '—' }}</dd></div>
          <div><dt>People</dt><dd>{{ num(openAccount.people) }}</dd></div>
          <div><dt>Growth</dt><dd>{{ growth(openAccount.growth) }}</dd></div>
          <div><dt>Funding</dt><dd>{{ openAccount.stage || '—' }}</dd></div>
          <div><dt>Founded</dt><dd>{{ openAccount.founded || '—' }}</dd></div>
        </dl>
        <h4>Activity</h4>
        <ul>
          <li>{{ openAccount.finding }} <span>{{ foundLabel(openAccount.foundHours) }}</span></li>
          <li>Scored the fit at {{ fitOf(openAccount) ?? '—' }} of 100</li>
          <li>Added the account to the database</li>
        </ul>
        <div class="ui-adb__detail-actions">
          <button type="button" class="ui-adb__text" @click="announce(`Added ${displayName(openAccount)} to a list`)">Add to list</button>
          <button type="button" class="ui-adb__primary" @click="emit('open', openAccount); announce(`Open account ${displayName(openAccount)}`)">Open account</button>
        </div>
      </div>
    </aside>
    <button v-else type="button" class="ui-adb__reopen" @click="workOpen = true">Open account panel</button>

    <div v-if="searchOpen" class="ui-adb__overlay" role="dialog" aria-label="Search accounts" @click.self="searchOpen = false">
      <div class="ui-adb__shell-search">
        <input v-model="shellQuery" type="search" placeholder="Search accounts…" />
        <button
          v-for="account in source.filter((item) => displayName(item).toLowerCase().includes(shellQuery.toLowerCase()))"
          :key="`${account.id}-${displayName(account)}`"
          type="button"
          @click="openRow(account); searchOpen = false"
        >
          {{ displayName(account) }}
        </button>
      </div>
    </div>
  </div>
  </div>
</template>
