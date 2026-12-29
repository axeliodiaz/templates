<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { areaPath, extent, formatMoney, linePath, sparkBars, sparkLine } from './chart.mjs'
import { REVENUE_NAV, revenueDataset } from './revenue-data.mjs'

const props = defineProps({
  theme: { type: String, default: 'margin' },
  workspace: { type: String, default: 'Northline' },
  user: { type: Object, default: () => ({ name: 'Jordan Hale', email: 'jordan@northline.example' }) },
  loading: { type: Boolean, default: false },
  empty: { type: Boolean, default: false },
  range: { type: String, default: '7d' },
})

const emit = defineEmits(['navigate', 'connect', 'export', 'save', 'update:range'])

const rangeId = ref(props.range)
const rangeOpen = ref(false)
const channelOpen = ref(false)
const channelFilter = ref('top4')
const sidebarOpen = ref(true)
const activeNav = ref('revenue')
const userOpen = ref(false)
const searchOpen = ref(false)
const searchQuery = ref('')
const notice = ref('')
const hoverIndex = ref(null)
const sessionsHover = ref(null)
const aovHover = ref(null)
const chartFocus = ref(0)
const reduced = ref(false)
const root = ref(null)

watch(() => props.range, (value) => { if (value) rangeId.value = value })

const FELIX_CHANNEL_COLORS = {
  organic: '#0f6f6e',
  paid: '#9a4d62',
  referral: '#1f7a62',
  email: '#5c4f86',
}

const data = computed(() => {
  const dataset = revenueDataset(rangeId.value)
  if (props.theme !== 'felix') return dataset
  return {
    ...dataset,
    channels: dataset.channels.map((channel) => ({
      ...channel,
      color: FELIX_CHANNEL_COLORS[channel.id] || channel.color,
    })),
  }
})
const visibleChannels = computed(() => {
  if (channelFilter.value === 'all') return data.value.channels
  if (channelFilter.value === 'top4') return data.value.channels
  return data.value.channels.filter((channel) => channel.id === channelFilter.value)
})

const chart = { w: 640, h: 220 }
const channelExtent = computed(() => extent(visibleChannels.value.flatMap((channel) => channel.values)))

function channelPath(channel) {
  const { min, max } = channelExtent.value
  return linePath(channel.values, chart.w, chart.h, min, max)
}

function hoverReadout(index, seriesList) {
  if (index == null) return null
  return {
    label: data.value.labels[index],
    rows: seriesList.map((series) => ({
      label: series.label,
      value: series.values[index],
      color: series.color,
    })),
  }
}

const channelHover = computed(() => hoverReadout(hoverIndex.value, visibleChannels.value))
const sessionSeries = computed(() => [
  { label: 'This week', color: 'var(--ra-line-a)', values: data.value.sessions.current },
  { label: 'Last week', color: 'var(--ra-line-b)', values: data.value.sessions.previous },
])
const aovSeries = computed(() => [
  { label: 'This week', color: 'var(--ra-line-a)', values: data.value.aov.current },
  { label: 'Last week', color: 'var(--ra-line-b)', values: data.value.aov.previous },
])

function setRange(id) {
  rangeId.value = id
  rangeOpen.value = false
  emit('update:range', id)
  notice.value = `${data.value.label} selected. Figures and charts updated.`
}

function onNav(item) {
  activeNav.value = item.id
  emit('navigate', item.label)
  notice.value = item.id === 'revenue' ? 'Revenue is the open page.' : `${item.label} opens here — this screen shows Revenue.`
}

function onConnect() {
  emit('connect')
  notice.value = 'Store connected'
}

function onExport() {
  emit('export', rangeId.value)
  notice.value = 'Export started'
}

function onSave() {
  emit('save', rangeId.value)
  notice.value = 'Saved to Reports'
}

function chartKey(event, setter, length) {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    const dir = event.key === 'ArrowRight' ? 1 : -1
    const next = Math.min(length - 1, Math.max(0, (setter === 'channel' ? chartFocus.value : 0) + dir))
    if (setter === 'channel') {
      chartFocus.value = next
      hoverIndex.value = next
    } else if (setter === 'sessions') sessionsHover.value = Math.min(length - 1, Math.max(0, (sessionsHover.value ?? 0) + dir))
    else aovHover.value = Math.min(length - 1, Math.max(0, (aovHover.value ?? 0) + dir))
  }
}

function onDocClick(event) {
  if (!root.value?.contains(event.target)) return
  if (!event.target.closest?.('[data-ra-menu]')) {
    rangeOpen.value = false
    channelOpen.value = false
    userOpen.value = false
  }
}

onMounted(() => {
  reduced.value = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  document.addEventListener('click', onDocClick)
})
onUnmounted(() => document.removeEventListener('click', onDocClick))

const searchHits = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const items = ['Revenue', 'Invoices', 'Payouts', 'Customers', 'Online store', 'Marketplace']
  return q ? items.filter((item) => item.toLowerCase().includes(q)) : items
})

function miniPath(series, w = 280, h = 92) {
  const { min, max } = extent(series)
  return linePath(series, w, h, min, max)
}
function miniArea(series, w = 280, h = 92) {
  const { min, max } = extent(series)
  return areaPath(series, w, h, min, max)
}
</script>

<template>
  <div class="ui-ra-shell">
  <section
    ref="root"
    class="ui-ra"
    :data-theme="theme"
    :data-reduced="reduced ? 'true' : 'false'"
    aria-label="Revenue analytics"
  >
    <aside class="ui-ra__side" :class="{ 'is-collapsed': !sidebarOpen }" aria-label="Workspace">
      <div class="ui-ra__brand">
        <span class="ui-ra__mark" aria-hidden="true">{{ workspace.slice(0, 1) }}</span>
        <strong v-if="sidebarOpen">{{ workspace }}</strong>
        <button type="button" class="ui-ra__iconbtn" :aria-expanded="sidebarOpen ? 'true' : 'false'" :aria-label="sidebarOpen ? 'Collapse sidebar' : 'Open sidebar'" @click="sidebarOpen = !sidebarOpen">
          <span aria-hidden="true">{{ sidebarOpen ? '⟨' : '⟩' }}</span>
        </button>
      </div>
      <label v-if="sidebarOpen" class="ui-ra__search">
        <span class="ui-ra__sr">Search workspace</span>
        <input v-model="searchQuery" type="search" placeholder="Search…" @focus="searchOpen = true" @keydown.escape="searchOpen = false" />
      </label>
      <button v-else type="button" class="ui-ra__iconbtn" aria-label="Search workspace" @click="sidebarOpen = true; searchOpen = true">⌕</button>
      <nav aria-label="Revenue pages">
        <button
          v-for="item in REVENUE_NAV.filter((entry) => entry.group === 'main')"
          :key="item.id"
          type="button"
          class="ui-ra__nav"
          :aria-current="activeNav === item.id ? 'page' : undefined"
          @click="onNav(item)"
        >
          <span>{{ sidebarOpen ? item.label : item.label.slice(0, 1) }}</span>
          <span v-if="item.badge && sidebarOpen" class="ui-ra__badge">{{ item.badge }}</span>
        </button>
        <p v-if="sidebarOpen" class="ui-ra__group">Channels</p>
        <button
          v-for="item in REVENUE_NAV.filter((entry) => entry.group === 'channels')"
          :key="item.id"
          type="button"
          class="ui-ra__nav"
          :aria-current="activeNav === item.id ? 'page' : undefined"
          @click="onNav(item)"
        >
          <span>{{ sidebarOpen ? item.label : item.label.slice(0, 1) }}</span>
        </button>
      </nav>
      <button type="button" class="ui-ra__user" data-ra-menu :aria-expanded="userOpen ? 'true' : 'false'" @click="userOpen = !userOpen">
        <span class="ui-ra__avatar" aria-hidden="true">{{ user.name.split(' ').map((part) => part[0]).join('') }}</span>
        <span v-if="sidebarOpen">{{ user.name }}</span>
      </button>
      <div v-if="userOpen" class="ui-ra__menu ui-ra__menu--user" data-ra-menu role="menu" aria-label="Account">
        <p>{{ user.name }}<small>{{ user.email }}</small></p>
        <button type="button" role="menuitem" @click="notice = 'Language stays English in this preview.'; userOpen = false">Language</button>
        <button type="button" role="menuitem" @click="notice = 'Appearance follows the preview theme.'; userOpen = false">Appearance</button>
        <button type="button" role="menuitem" @click="notice = 'Integrations open here.'; userOpen = false">Integrations</button>
        <button type="button" role="menuitem" @click="notice = 'Settings open here.'; userOpen = false">Settings</button>
        <button type="button" role="menuitem" @click="notice = 'Download apps opens here.'; userOpen = false">Download apps</button>
        <button type="button" role="menuitem" @click="notice = 'Changelog opens here.'; userOpen = false">Changelog</button>
        <button type="button" role="menuitem" @click="notice = 'Learn more opens here.'; userOpen = false">Learn more</button>
        <button type="button" role="menuitem" @click="notice = 'Signed out of the preview only.'; userOpen = false">Log out</button>
      </div>
    </aside>

    <div class="ui-ra__main">
      <header class="ui-ra__head">
        <p class="ui-ra__crumb">Analytics <span aria-hidden="true">/</span> Revenue</p>
        <div class="ui-ra__actions">
          <div class="ui-ra__menuwrap" data-ra-menu>
            <button type="button" class="ui-ra__btn" :aria-expanded="rangeOpen ? 'true' : 'false'" aria-haspopup="listbox" @click="rangeOpen = !rangeOpen">{{ data.label }}</button>
            <ul v-if="rangeOpen" class="ui-ra__menu" role="listbox" aria-label="Date range">
              <li v-for="item in [{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }, { id: '90d', label: 'Last 90 days' }]" :key="item.id">
                <button type="button" role="option" :aria-selected="rangeId === item.id ? 'true' : 'false'" @click="setRange(item.id)">{{ item.label }}</button>
              </li>
            </ul>
          </div>
          <button type="button" class="ui-ra__btn" @click="onExport">Export</button>
          <button type="button" class="ui-ra__btn ui-ra__btn--primary" @click="onSave">Save as report</button>
        </div>
      </header>

      <div v-if="searchOpen" class="ui-ra__command" role="dialog" aria-label="Search">
        <p>Jump to a page</p>
        <button v-for="hit in searchHits" :key="hit" type="button" @click="notice = `${hit} opens here.`; searchOpen = false">{{ hit }}</button>
      </div>

      <div v-if="empty" class="ui-ra__empty">
        <h3>No revenue yet</h3>
        <p>Key figures, channels and top products show up here once your first orders come in.</p>
        <button type="button" class="ui-ra__btn ui-ra__btn--primary" @click="onConnect">Connect store</button>
      </div>

      <template v-else>
        <div class="ui-ra__stats" :aria-busy="loading ? 'true' : 'false'" data-kpi-slot="tiles">
          <article v-for="stat in data.stats" :key="stat.id" class="ui-ra__stat">
            <template v-if="loading">
              <span class="ui-ra__skel ui-ra__skel--label" />
              <span class="ui-ra__skel ui-ra__skel--value" />
            </template>
            <template v-else>
              <p>{{ stat.label }}</p>
              <strong>{{ stat.value }}</strong>
              <span class="ui-ra__delta" :data-good="stat.direction === stat.good ? 'yes' : 'no'">
                {{ stat.direction === 'up' ? '▲' : '▼' }} {{ stat.delta }}
                <span class="ui-ra__sr">{{ stat.direction === stat.good ? 'favorable' : 'unfavorable' }} change</span>
              </span>
              <svg class="ui-ra__spark" viewBox="0 0 72 28" aria-hidden="true">
                <rect v-for="(bar, index) in sparkBars(stat.bars)" :key="index" :x="bar.x" :y="bar.y" :width="bar.w" :height="bar.h" rx="1" />
              </svg>
            </template>
          </article>
        </div>

        <div class="ui-ra__split">
          <article class="ui-ra__card">
            <header>
              <div>
                <h3>Revenue by channel</h3>
                <p v-if="!loading"><strong>{{ data.channelTotal }}</strong> <span class="ui-ra__delta" data-good="yes">▲ {{ data.channelDelta }}</span></p>
                <span v-else class="ui-ra__skel ui-ra__skel--value" />
              </div>
              <div class="ui-ra__menuwrap" data-ra-menu>
                <button type="button" class="ui-ra__btn" :aria-expanded="channelOpen ? 'true' : 'false'" @click="channelOpen = !channelOpen">
                  {{ channelFilter === 'all' ? 'All channels' : channelFilter === 'top4' ? 'Top 4 channels' : visibleChannels[0]?.label }}
                </button>
                <ul v-if="channelOpen" class="ui-ra__menu" role="listbox" aria-label="Channel filter">
                  <li><button type="button" role="option" @click="channelFilter = 'top4'; channelOpen = false">Top 4 channels</button></li>
                  <li><button type="button" role="option" @click="channelFilter = 'all'; channelOpen = false">All channels</button></li>
                  <li v-for="channel in data.channels" :key="channel.id">
                    <button type="button" role="option" @click="channelFilter = channel.id; channelOpen = false">{{ channel.label }}</button>
                  </li>
                </ul>
              </div>
            </header>
            <div v-if="loading" class="ui-ra__skel ui-ra__skel--chart" />
            <div v-else class="ui-ra__chart" tabindex="0" role="img" :aria-label="`Revenue by channel, ${data.label}. Use arrow keys to step through days.`" @keydown="chartKey($event, 'channel', data.labels.length)" @mouseleave="hoverIndex = null">
              <svg :viewBox="`0 0 ${chart.w} ${chart.h}`" preserveAspectRatio="none">
                <path v-for="channel in visibleChannels" :key="channel.id" :d="channelPath(channel)" fill="none" :stroke="channel.color" stroke-width="2.5" />
              </svg>
              <button
                v-for="(label, index) in data.labels"
                :key="label + index"
                type="button"
                class="ui-ra__hit"
                :style="{ left: `${(index / Math.max(data.labels.length - 1, 1)) * 100}%` }"
                :aria-label="`${label}: ${visibleChannels.map((channel) => `${channel.label} ${formatMoney(channel.values[index])}`).join(', ')}`"
                @mouseenter="hoverIndex = index"
                @focus="hoverIndex = index; chartFocus = index"
              />
              <div v-if="channelHover" class="ui-ra__tip" role="status">
                <strong>{{ channelHover.label }}</strong>
                <span v-for="row in channelHover.rows" :key="row.label"><i :style="{ background: row.color }" />{{ row.label }} {{ formatMoney(row.value) }}</span>
              </div>
              <p class="ui-ra__axis"><span>{{ data.labels[0] }}</span><span>{{ data.labels[Math.floor(data.labels.length / 2)] }}</span><span>{{ data.labels[data.labels.length - 1] }}</span></p>
            </div>
            <ul class="ui-ra__legend">
              <li v-for="channel in visibleChannels" :key="channel.id"><i :style="{ background: channel.color }" />{{ channel.label }}</li>
            </ul>
          </article>

          <article class="ui-ra__card">
            <h3>Revenue breakdown</h3>
            <ul class="ui-ra__break">
              <li v-for="row in data.breakdown" :key="row.label">
                <template v-if="loading"><span class="ui-ra__skel" /><span class="ui-ra__skel" /></template>
                <template v-else>
                  <span>{{ row.label }}</span>
                  <strong>{{ row.value }}</strong>
                  <svg viewBox="0 0 64 22" aria-hidden="true"><path :d="sparkLine(row.spark)" fill="none" :data-tone="row.tone" /></svg>
                </template>
              </li>
            </ul>
          </article>
        </div>

        <div class="ui-ra__bottom">
          <article class="ui-ra__card">
            <h3>Top products</h3>
            <ul class="ui-ra__products">
              <li v-for="product in data.products" :key="product.label">
                <template v-if="loading"><span class="ui-ra__skel" /><span class="ui-ra__skel ui-ra__skel--bar" /></template>
                <template v-else>
                  <div><span>{{ product.label }}</span><strong>{{ product.value }}</strong></div>
                  <span class="ui-ra__bar" :style="{ width: product.share + '%' }" :aria-label="`${product.label} ${product.share}% of the top product`" />
                </template>
              </li>
            </ul>
          </article>

          <article class="ui-ra__card">
            <h3>Sessions over time</h3>
            <p v-if="!loading"><strong>{{ data.sessions.value }}</strong> <span class="ui-ra__delta" data-good="yes">▲ {{ data.sessions.delta }}</span></p>
            <div v-if="loading" class="ui-ra__skel ui-ra__skel--chart" />
            <div v-else class="ui-ra__chart ui-ra__chart--sm" tabindex="0" role="img" aria-label="Sessions over time. Arrow keys step through days." @keydown="chartKey($event, 'sessions', data.sessions.current.length)" @mouseleave="sessionsHover = null">
              <svg viewBox="0 0 280 92" preserveAspectRatio="none">
                <path :d="miniArea(data.sessions.current)" class="ui-ra__area" />
                <path :d="miniPath(data.sessions.current)" class="ui-ra__stroke-a" fill="none" />
                <path :d="miniPath(data.sessions.previous)" class="ui-ra__stroke-b" fill="none" />
              </svg>
              <button v-for="(label, index) in data.labels" :key="'s' + index" type="button" class="ui-ra__hit" :style="{ left: `${(index / Math.max(data.labels.length - 1, 1)) * 100}%` }" :aria-label="`${label} sessions`" @mouseenter="sessionsHover = index" @focus="sessionsHover = index" />
              <div v-if="sessionsHover != null" class="ui-ra__tip" role="status">
                <strong>{{ data.labels[sessionsHover] }}</strong>
                <span>This period {{ data.sessions.current[sessionsHover].toLocaleString('en-US') }}</span>
                <span>Previous {{ data.sessions.previous[sessionsHover].toLocaleString('en-US') }}</span>
              </div>
            </div>
            <p class="ui-ra__caption">{{ data.compare }}</p>
          </article>

          <article class="ui-ra__card">
            <h3>Average order value</h3>
            <p v-if="!loading"><strong>{{ data.aov.value }}</strong> <span class="ui-ra__delta" data-good="yes">▲ {{ data.aov.delta }}</span></p>
            <div v-if="loading" class="ui-ra__skel ui-ra__skel--chart" />
            <div v-else class="ui-ra__chart ui-ra__chart--sm" tabindex="0" role="img" aria-label="Average order value. Arrow keys step through days." @keydown="chartKey($event, 'aov', data.aov.current.length)" @mouseleave="aovHover = null">
              <svg viewBox="0 0 280 92" preserveAspectRatio="none">
                <path :d="miniPath(data.aov.current)" class="ui-ra__stroke-a" fill="none" />
                <path :d="miniPath(data.aov.previous)" class="ui-ra__stroke-b" fill="none" />
              </svg>
              <button v-for="(label, index) in data.labels" :key="'a' + index" type="button" class="ui-ra__hit" :style="{ left: `${(index / Math.max(data.labels.length - 1, 1)) * 100}%` }" :aria-label="`${label} order value`" @mouseenter="aovHover = index" @focus="aovHover = index" />
              <div v-if="aovHover != null" class="ui-ra__tip" role="status">
                <strong>{{ data.labels[aovHover] }}</strong>
                <span>This period ${{ data.aov.current[aovHover] }}</span>
                <span>Previous ${{ data.aov.previous[aovHover] }}</span>
              </div>
            </div>
            <p class="ui-ra__caption">{{ data.compare }}</p>
          </article>
        </div>
      </template>

      <p class="ui-ra__status" role="status">{{ notice }}</p>
    </div>
  </section>
  </div>
</template>
