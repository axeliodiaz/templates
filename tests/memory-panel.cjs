const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { pathToFileURL } = require('node:url')
const vue = require('vue')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const root = path.resolve(__dirname, '..')
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')
const folder = '.vitepress/theme/memory-panel/'
const definition = JSON.parse(read(folder + 'memory-panel.json'))
const source = read(folder + 'MarginMemoryPanel.vue')
const doc = read(folder + 'MarginMemoryPanelDoc.vue')
const agent = read('margin/agent-instructions/memory-panel.md')
const css = read('.vitepress/theme/margin-memory-panel.css')

async function main() {
  assert.equal(definition.type, 'memory-panel')
  const ids = new Set()
  for (const item of definition.memory.items) {
    assert.ok(!ids.has(item.id))
    ids.add(item.id)
    for (const field of [
      'id',
      'title',
      'value',
      'source',
      'capturedAt',
      'retention',
      'reason',
    ])
      assert.ok(typeof item[field] === 'string' && item[field])
    assert.ok(['Durable facts', 'Transient hints'].includes(item.group))
    assert.equal(typeof item.pinned, 'boolean')
    assert.equal(typeof item.reviewed, 'boolean')
  }
  assert.ok(ids.size >= 4)
  for (const filename of [
    'MarginMemoryPanel.vue',
    'MarginMemoryPanelDemo.vue',
    'MarginMemoryPanelDoc.vue',
  ]) {
    const { descriptor, errors } = parse(read(folder + filename))
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: filename })
    const compiled = compileTemplate({
      source: descriptor.template.content,
      filename,
      id: filename,
      compilerOptions: { bindingMetadata: script.bindings },
    })
    assert.deepEqual(compiled.errors, [])
  }
  const headings = [
    'Preview / Code',
    'When to use',
    'When not to use',
    'Installation',
    'Usage',
    'API reference',
    'Keyboard interactions',
    'Accessibility',
    'Motion',
    'Responsive behavior',
    'Notes for AI',
  ]
  for (const text of [doc, agent]) {
    let index = -1
    for (const heading of headings) {
      const next = text.indexOf(heading)
      assert.ok(next > index, `Missing or out of order: ${heading}`)
      index = next
    }
    assert.ok(text.includes('var(--motion-duration)'))
    assert.ok(text.includes('prefers-reduced-motion: reduce'))
    for (const field of [
      'capturedAt',
      'retention',
      'pinned',
      'reviewed',
      'refresh',
      'change',
    ])
      assert.ok(text.includes(field))
    assert.ok(!text.includes('MarginAffectUiPattern'))
  }
  assert.ok(
    read('margin/memory-panel.md').includes(
      'theme/memory-panel/MarginMemoryPanelDoc.vue',
    ),
  )
  assert.ok(read('.vitepress/config.mts').includes('/margin/memory-panel'))
  assert.ok(
    read('.vitepress/theme/index.ts').includes(
      "import './margin-memory-panel.css'",
    ),
  )
  assert.ok(
    doc.includes('MarginExampleTabs') && doc.includes('MEMORY_PANEL_SCHEMA'),
  )
  assert.match(source, /aria-pressed/)
  assert.match(source, /role="status" aria-live="polite" aria-atomic="true"/)
  assert.match(source, /@keydown.esc.prevent/)
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  assert.match(css, /var\(--surface/)
  assert.match(css, /var\(--motion-duration\)/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  for (const width of [860, 560])
    assert.ok(css.includes(`max-width: ${width}px`))
  const { MEMORY_PANEL_SCHEMA } = await import(
    pathToFileURL(
      path.join(root, '.vitepress/theme/margin-example-schemas.mjs'),
    )
  )
  for (const row of MEMORY_PANEL_SCHEMA) {
    let value = definition
    for (const part of row.field.split('.')) value = value[part]
    assert.notEqual(value, undefined, `Schema field ${row.field} must exist`)
  }
  assert.deepEqual(
    MEMORY_PANEL_SCHEMA.map((row) => row.field),
    [
      'type',
      'memory.title',
      'memory.subtitle',
      'memory.workspace',
      'memory.items',
    ],
  )

  // Exercise the actual setup functions and Vue watchers, not a duplicated state model.
  const props = vue.reactive({
    definition: JSON.parse(JSON.stringify(definition)),
  })
  const events = []
  const { descriptor } = parse(source)
  const motionStub = require('./margin-example-motion-stub.cjs')
  const setup = motionStub.stripMotionSetup(descriptor.scriptSetup.content.replace(/^import .*$/gm, ''))
  const state = vm.runInNewContext(
    `(function() { ${setup}; return { items, query, scope, selectedId, selected, draft, canSave, visibleItems, pinnedCount, removed, notice, save, pin, forget, undo, refresh } })()`,
    {
      ...vue,
      ...motionStub,
      memoryPanelDef: definition,
      defineProps: () => props,
      defineEmits:
        () =>
        (...args) =>
          events.push(args),
    },
  )
  const tick = () => vue.nextTick()
  await tick()
  assert.equal(state.items.value.length, 5)
  assert.equal(state.selected.value.id, 'target-branch')
  assert.equal(state.canSave.value, false)
  state.draft.value = '   '
  state.save()
  assert.equal(events.length, 0)
  state.draft.value = '  Use develop for the next run.  '
  state.save()
  await tick()
  assert.equal(state.selected.value.value, 'Use develop for the next run.')
  assert.equal(state.selected.value.reviewed, true)
  assert.equal(events.at(-1)[1].action, 'edit')
  assert.equal(
    props.definition.memory.items[0].value,
    definition.memory.items[0].value,
  )
  const snapshot = events.at(-1)[1].items
  state.pin()
  await tick()
  assert.equal(state.pinnedCount.value, 1)
  assert.equal(snapshot[0].pinned, true, 'Event payload must be detached')
  state.scope.value = 'Transient hints'
  await tick()
  assert.equal(state.visibleItems.value.length, 3)
  assert.equal(state.draft.value, state.selected.value.value)
  state.query.value = 'Hoy'
  await tick()
  assert.equal(state.visibleItems.value.length, 1)
  assert.equal(state.selected.value.id, 'worktree')
  state.refresh()
  assert.equal(events.at(-1)[0], 'refresh')
  assert.equal(events.at(-1)[1].source, state.selected.value.source)
  await state.forget()
  await tick()
  assert.equal(state.items.value.length, 4)
  assert.equal(state.selected.value, null)
  assert.equal(state.visibleItems.value.length, 0)
  state.undo()
  await tick()
  assert.equal(state.items.value.length, 5)
  assert.equal(state.selected.value.id, 'worktree')
  assert.equal(state.removed.value, null)
  state.scope.value = 'Pinned'
  await tick()
  state.pin()
  await tick()
  assert.equal(state.visibleItems.value.length, 0)
  assert.equal(state.selected.value, null)
  props.definition = {
    ...definition,
    memory: { ...definition.memory, items: [] },
  }
  await tick()
  assert.equal(state.items.value.length, 0)
  assert.equal(state.selected.value, null)
  assert.equal(state.canSave.value, false)
  assert.equal(state.removed.value, null)
  state.pin()
  state.save()
  state.refresh()
  await state.forget()
  state.undo()
  props.definition = JSON.parse(JSON.stringify(definition))
  await tick()
  while (state.items.value.length) {
    await state.forget()
    await tick()
  }
  assert.equal(state.visibleItems.value.length, 0)
  state.undo()
  await tick()
  assert.equal(state.items.value.length, 1)
  assert.ok(state.selected.value)
  console.log('memory-panel contract and state verification: PASS')
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
