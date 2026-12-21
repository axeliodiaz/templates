<script setup>
defineProps({
  /** @type {import('vue').PropType<{ lead?: string, sections: { id: string, title: string, items: string[] }[] }>} */
  spec: { type: Object, required: true },
})

/** @param {string} text */
function inlineParts(text) {
  return text.split(/(`[^`]+`)/g).filter(Boolean).map((segment) => {
    if (segment.startsWith('`') && segment.endsWith('`')) {
      return { type: 'code', text: segment.slice(1, -1) }
    }
    return { type: 'text', text: segment }
  })
}
</script>

<template>
  <section class="mg-iui-notes" aria-label="Intelligent UI composition rules">
    <p class="mg-iui-notes__lead">{{ spec.lead }}</p>
    <div
      v-for="section in spec.sections"
      :key="section.id"
      class="mg-iui-notes__section"
    >
      <h3 :id="`iui-${section.id}`">{{ section.title }}</h3>
      <ul class="mg-iui-notes__list">
        <li v-for="(item, index) in section.items" :key="index">
          <template v-for="(part, partIndex) in inlineParts(item)" :key="partIndex">
            <code v-if="part.type === 'code'">{{ part.text }}</code>
            <template v-else>{{ part.text }}</template>
          </template>
        </li>
      </ul>
    </div>
  </section>
</template>