<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import { reactive, ref, watch } from 'vue'

const props = defineProps({
  definition: {
    type: Object,
    required: true,
  },
})

const root = ref(null)
const { replay } = useMarginExampleMotion(root)

const controlState = reactive(
  Object.fromEntries(
    (props.definition.controls || []).map((control) => [
      control.id,
      control.selected || control.options?.[0] || '',
    ]),
  ),
)
watch(controlState, () => replay(), { deep: true })

function isVisible(block) {
  if (!block?.when) return true
  return Object.entries(block.when).every(([key, value]) => controlState[key] === value)
}
</script>

<template>
  <section ref="root" class="mg-au" :data-slug="definition.slug" aria-label="AffectUI pattern preview">
    <header class="mg-au__top">
      <div>
        <p class="mg-au__eyebrow">{{ definition.meta.eyebrow }}</p>
        <h3 class="mg-au__title">{{ definition.meta.title }}</h3>
        <p class="mg-au__subtitle">{{ definition.meta.subtitle }}</p>
      </div>
      <div v-if="definition.meta.badges?.length" class="mg-au__badges" aria-hidden="true">
        <span v-for="badge in definition.meta.badges" :key="badge">{{ badge }}</span>
      </div>
    </header>

    <div v-if="definition.controls?.length" class="mg-au__controls">
      <div
        v-for="control in definition.controls"
        :key="control.id"
        class="mg-au__seg"
        :aria-label="control.label"
        role="tablist"
      >
        <button
          v-for="option in control.options"
          :key="option"
          type="button"
          :class="{ 'is-active': controlState[control.id] === option }"
          :aria-pressed="controlState[control.id] === option"
          @click="controlState[control.id] = option"
        >
          {{ option }}
        </button>
      </div>
    </div>

    <div v-if="definition.metrics?.length" class="mg-au__metrics">
      <article v-for="metric in definition.metrics" :key="metric.label" class="mg-au__metric">
        <small>{{ metric.label }}</small>
        <strong>{{ metric.value }}</strong>
        <span v-if="metric.detail">{{ metric.detail }}</span>
      </article>
    </div>

    <div class="mg-au__grid">
      <article
        v-for="panel in definition.panels.filter(isVisible)"
        :key="panel.title"
        class="mg-au__panel"
        :class="panel.span === 2 ? 'mg-au__panel--wide' : ''"
      >
        <header class="mg-au__panel-head">
          <div>
            <p v-if="panel.eyebrow" class="mg-au__eyebrow">{{ panel.eyebrow }}</p>
            <h4>{{ panel.title }}</h4>
          </div>
          <span v-if="panel.badge" class="mg-au__panel-badge">{{ panel.badge }}</span>
        </header>

        <template v-if="panel.type === 'rows'">
          <div class="mg-au__rows">
            <div v-for="row in panel.items" :key="row.title" class="mg-au__row" :data-status="row.status || 'neutral'">
              <div>
                <strong>{{ row.title }}</strong>
                <p v-if="row.body">{{ row.body }}</p>
              </div>
              <div class="mg-au__row-meta">
                <span v-if="row.meta">{{ row.meta }}</span>
                <div v-if="row.chips?.length" class="mg-au__chips" aria-hidden="true">
                  <span v-for="chip in row.chips" :key="chip">{{ chip }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>

        <template v-else-if="panel.type === 'timeline'">
          <ol class="mg-au__timeline">
            <li v-for="event in panel.items" :key="event.title" :data-status="event.status || 'neutral'">
              <span class="mg-au__timeline-time">{{ event.time }}</span>
              <div>
                <strong>{{ event.title }}</strong>
                <p>{{ event.detail }}</p>
              </div>
            </li>
          </ol>
        </template>

        <template v-else-if="panel.type === 'stats'">
          <div class="mg-au__stats">
            <div v-for="item in panel.items" :key="item.label" class="mg-au__stat">
              <small>{{ item.label }}</small>
              <strong>{{ item.value }}</strong>
              <span v-if="item.detail">{{ item.detail }}</span>
            </div>
          </div>
        </template>

        <template v-else-if="panel.type === 'meters'">
          <div class="mg-au__meters">
            <div v-for="item in panel.items" :key="item.label" class="mg-au__meter">
              <div class="mg-au__meter-top">
                <strong>{{ item.label }}</strong>
                <span>{{ item.value }}</span>
              </div>
              <div class="mg-au__meter-bar"><i :style="{ width: item.percent + '%' }" /></div>
              <small v-if="item.detail">{{ item.detail }}</small>
            </div>
          </div>
        </template>

        <template v-else-if="panel.type === 'steps'">
          <ol class="mg-au__steps">
            <li v-for="step in panel.items" :key="step.label" :data-status="step.status || 'neutral'">
              <span class="mg-au__step-dot" aria-hidden="true" />
              <div>
                <strong>{{ step.label }}</strong>
                <p>{{ step.detail }}</p>
              </div>
            </li>
          </ol>
        </template>

        <template v-else-if="panel.type === 'columns'">
          <div class="mg-au__columns">
            <section v-for="column in panel.columns" :key="column.title" class="mg-au__column">
              <h5>{{ column.title }}</h5>
              <ul>
                <li v-for="item in column.items" :key="item">{{ item }}</li>
              </ul>
            </section>
          </div>
        </template>

        <template v-else-if="panel.type === 'kv'">
          <dl class="mg-au__kv">
            <div v-for="row in panel.items" :key="row.label">
              <dt>{{ row.label }}</dt>
              <dd>{{ row.value }}</dd>
            </div>
          </dl>
        </template>

        <template v-else-if="panel.type === 'empty'">
          <div class="mg-au__empty">
            <div class="mg-au__empty-icon" aria-hidden="true">{{ panel.icon || '◎' }}</div>
            <strong>{{ panel.title }}</strong>
            <p>{{ panel.detail }}</p>
            <div v-if="panel.actions?.length" class="mg-au__chips">
              <span v-for="action in panel.actions" :key="action">{{ action }}</span>
            </div>
          </div>
        </template>

        <template v-else-if="panel.type === 'callout'">
          <div class="mg-au__callout">
            <strong>{{ panel.title }}</strong>
            <p>{{ panel.detail }}</p>
            <div v-if="panel.actions?.length" class="mg-au__chips">
              <span v-for="action in panel.actions" :key="action">{{ action }}</span>
            </div>
          </div>
        </template>
      </article>
    </div>

    <p v-if="definition.footerNote" class="mg-au__footer">{{ definition.footerNote }}</p>
  </section>
</template>
