<script setup>
const props = defineProps({
  workspace: { type: String, default: 'Relay' },
  owner: { type: Object, default: () => ({ name: 'Jordan Hale', initials: 'JH' }) },
  current: { type: String, default: 'Agents' },
  inboxCount: { type: Number, default: 0 },
  theme: { type: String, default: 'margin' },
  surface: { type: String, default: 'margin' },
})

const emit = defineEmits(['navigate'])

const nav = [
  { id: 'Thread', label: 'Thread' },
  { id: 'Inbox', label: 'Inbox' },
  { id: 'Agents', label: 'Agents' },
  { id: 'Tasks', label: 'Tasks' },
  { id: 'Skills', label: 'Skills' },
]

function go(label) {
  emit('navigate', label)
}
</script>

<template>
  <div class="ui-ags-chrome" :data-theme="theme" :data-surface="surface">
    <aside class="ui-ags-side" aria-label="Workspace">
      <div class="ui-ags-side__brand">
        <span class="ui-ags-side__logo" aria-hidden="true" />
        <strong>{{ workspace }}</strong>
      </div>
      <nav class="ui-ags-side__nav" aria-label="Agent workspace">
        <button
          v-for="item in nav"
          :key="item.id"
          type="button"
          class="ui-ags-side__link"
          :class="{ 'is-current': current === item.label }"
          :aria-current="current === item.label ? 'page' : undefined"
          @click="go(item.label)"
        >
          <span>{{ item.label }}</span>
          <span v-if="item.label === 'Inbox' && inboxCount" class="ui-ags-side__count">{{ inboxCount }}</span>
        </button>
      </nav>
      <div class="ui-ags-side__user">
        <span class="ui-ags-side__avatar" aria-hidden="true">{{ owner.initials }}</span>
        <span>{{ owner.name }}</span>
      </div>
    </aside>
    <div class="ui-ags-chrome__main">
      <nav class="ui-ags-topnav" aria-label="Agent screens">
        <button
          v-for="item in nav.filter((entry) => ['Agents', 'Tasks', 'Skills'].includes(entry.label))"
          :key="item.id"
          type="button"
          class="ui-ags-tab"
          :class="{ 'is-on': current === item.label }"
          :aria-current="current === item.label ? 'page' : undefined"
          @click="go(item.label)"
        >
          {{ item.label }}
        </button>
      </nav>
      <slot />
    </div>
  </div>
</template>
