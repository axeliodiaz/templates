const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const Module = require('node:module')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const dir = '.vitepress/theme/diff-timeline/'
const definition = JSON.parse(read(dir + 'diff-timeline.json'))
const sections = ['preview-code', 'when-to-use', 'when-not-to-use', 'installation', 'usage', 'api-reference', 'keyboard-interactions', 'accessibility', 'motion', 'responsive-behavior', 'notes-for-ai']
const doc = read(dir + 'MarginDiffTimelineDoc.vue')
for (const section of sections) assert.ok(doc.includes(`id="${section}"`), section)
assert.match(read('margin/diff-timeline.md'), /theme\/diff-timeline\/MarginDiffTimelineDoc.vue/)
assert.match(doc, /MarginExampleTabs/)
assert.match(read(dir + 'MarginDiffTimelineDemo.vue'), /marginGuidePreviewDark/)
assert.doesNotMatch(read(dir + 'MarginDiffTimeline.vue'), /MarginAffectUiPattern/)
const css = read('.vitepress/theme/margin-diff-timeline.css')
for (const pattern of [/var\(--surface/, /var\(--ink/, /var\(--motion-duration\)/, /prefers-reduced-motion: reduce/, /outline: 2px solid #6389ea/, /outline-offset: 3px/, /max-width: 860px/, /max-width: 560px/]) assert.match(css, pattern)
assert.match(read('.vitepress/theme/index.ts'), /import '.\/margin-diff-timeline.css'/)
assert.equal(definition.type, 'diff-timeline')
const ids = new Set()
let previous = 0
for (const event of definition.events) {
  assert.ok(!ids.has(event.id), 'unique event ids')
  assert.ok(['push', 'comment', 'resolution'].includes(event.kind))
  for (const field of ['actor', 'title', 'detail', 'commit', 'time', 'datetime']) assert.ok(event[field], field)
  assert.ok(Date.parse(event.datetime) >= previous, 'chronological events')
  previous = Date.parse(event.datetime)
  if (event.kind === 'push') for (const file of event.files) {
    assert.ok(file.path)
    for (const line of file.lines) {
      assert.ok(['context', 'add', 'remove'].includes(line.kind))
      assert.equal(typeof line.text, 'string')
    }
  }
  if (event.kind === 'comment') assert.ok(event.path)
  if (event.kind === 'resolution') {
    assert.ok(ids.has(event.commentId), 'resolution references an earlier event')
    assert.equal(definition.events.find(item => item.id === event.commentId).kind, 'comment')
  }
  ids.add(event.id)
}
assert.ok(ids.has(definition.defaultEventId))

async function main() {
  const { DIFF_TIMELINE_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  const instructions = read('margin/agent-instructions/diff-timeline.md')
  for (const { field } of DIFF_TIMELINE_SCHEMA) {
    const parts = field.replaceAll('[]', '').split('.')
    let value = definition
    for (const part of parts) {
      if (Array.isArray(value)) value = value.find(item => item[part] !== undefined)
      value = value?.[part]
    }
    assert.notEqual(value, undefined, `schema field ${field} exists`)
    assert.ok(instructions.includes(field), `agent API documents ${field}`)
  }
  const { parse, compileScript } = require('@vue/compiler-sfc')
  const { transformSync } = require('esbuild')
  // Compile the real SFC and exercise it through Vue's renderer; no source-code model of behavior.
  function loadComponent(name) {
    const filename = path.join(root, dir, name)
    const { descriptor, errors } = parse(fs.readFileSync(filename, 'utf8'))
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: name, inlineTemplate: true })
    const code = transformSync(script.content, { format: 'cjs', loader: 'js' }).code
    const mod = new Module(filename, module)
    mod.filename = filename
    mod.paths = Module._nodeModulePaths(path.dirname(filename))
    mod._compile(code, filename)
    return mod.exports.default
  }
  for (const name of ['MarginDiffTimelineDemo.vue', 'MarginDiffTimelineDoc.vue']) {
    const { descriptor, errors } = parse(read(dir + name))
    assert.deepEqual(errors, [])
    compileScript(descriptor, { id: name, inlineTemplate: true })
  }
  const Component = loadComponent('MarginDiffTimeline.vue')
  const { createRenderer, h, nextTick, ref } = require('vue')
  const node = (tag, text = '') => ({ tag, text, children: [], props: {}, parent: null })
  const renderer = createRenderer({
    createElement: tag => node(tag), createText: text => node('#text', text), createComment: text => node('#comment', text),
    setText: (n, text) => { n.text = text }, setElementText: (n, text) => { n.text = text; n.children = [] },
    patchProp: (n, key, previous, value) => { n.props[key] = value },
    insert(n, parent, anchor) {
      if (n.parent) n.parent.children.splice(n.parent.children.indexOf(n), 1)
      n.parent = parent
      const index = anchor ? parent.children.indexOf(anchor) : -1
      parent.children.splice(index < 0 ? parent.children.length : index, 0, n)
    },
    remove(n) { if (n.parent) n.parent.children.splice(n.parent.children.indexOf(n), 1) },
    parentNode: n => n.parent, nextSibling: n => n.parent?.children[n.parent.children.indexOf(n) + 1] || null,
  })
  const all = n => [n, ...n.children.flatMap(all)]
  const text = n => (n.tag === '#comment' ? '' : n.text) + n.children.map(text).join('')
  const container = node('root')
  const current = ref(structuredClone(definition))
  const selections = [], changes = []
  const app = renderer.createApp({ render: () => h(Component, { definition: current.value, onSelect: payload => selections.push(payload), 'onResolution-change': payload => changes.push(payload) }) })
  app.mount(container)
  const buttons = () => all(container).filter(n => n.tag === 'button')
  const button = label => { const found = buttons().find(n => text(n).includes(label)); assert.ok(found, label); return found }
  const click = async label => { button(label).props.onClick(); await nextTick() }
  const detail = () => all(container).find(n => n.props['aria-label'] === 'Selected event details')
  assert.match(text(detail()), /iOS parity patch/)
  assert.match(text(detail()), /Latest checkpoint/)
  assert.match(text(container), /4 pushes2 comments1 open findings/)
  await click('Comments')
  assert.equal(buttons().filter(n => n.props.class === 'mg-dt__event').length, 2)
  assert.match(text(detail()), /Use a deterministic guard/)
  assert.equal(selections.length, 0, 'filter fallback emits no selection')
  await click('Check the compact iOS label')
  assert.deepEqual(selections.at(-1), { eventId: 'ios-review', commit: 'd64f1c5' })
  await click('Resolve finding')
  assert.deepEqual(changes.at(-1), { eventId: 'ios-review', resolved: true })
  assert.match(text(container), /0 open findings/)
  await click('Reopen finding')
  assert.equal(changes.at(-1).resolved, false)
  assert.deepEqual(current.value, definition, 'fixture is never mutated')
  let focused = -1, prevented = false
  const eventButtons = buttons().filter(n => n.props.class === 'mg-dt__event')
  eventButtons[1].props.onKeydown({ key: 'Home', preventDefault() { prevented = true }, currentTarget: { closest: () => ({ querySelectorAll: () => eventButtons.map((_, i) => ({ focus() { focused = i } })) }) } })
  await nextTick()
  assert.equal(focused, 0)
  assert.equal(prevented, true)
  assert.equal(selections.at(-1).eventId, 'guard-review')
  for (const [index, key, target] of [[0, 'ArrowUp', 0], [0, 'ArrowDown', 1], [1, 'ArrowDown', 1], [1, 'ArrowUp', 0], [0, 'End', 1]]) {
    eventButtons[index].props.onKeydown({ key, preventDefault() {}, currentTarget: { closest: () => ({ querySelectorAll: () => eventButtons.map((_, i) => ({ focus() { focused = i } })) }) } })
    await nextTick()
    assert.equal(focused, target, key)
    assert.equal(selections.at(-1).eventId, ['guard-review', 'ios-review'][target])
  }
  await click('Resolutions')
  assert.match(text(detail()), /Historical resolution/)
  await click('Pushes')
  assert.match(text(detail()), /Initial patch/)
  current.value = { ...structuredClone(definition), events: [], defaultEventId: 'missing' }
  await nextTick()
  assert.match(text(container), /No events in this view/)
  assert.match(text(detail()), /No checkpoint selected/)
  await click('Comments')
  assert.match(text(detail()), /No checkpoint selected/)
  current.value = { ...structuredClone(definition), defaultEventId: 'invalid' }
  await nextTick()
  assert.match(text(detail()), /Initial patch/)
  assert.match(text(container), /1 open findings/)
  current.value = { ...structuredClone(definition), events: [definition.events[0]] }
  await nextTick()
  await click('Comments')
  assert.match(text(container), /No events in this view/)
  assert.match(text(detail()), /No checkpoint selected/)
  await click('Pushes')
  assert.match(text(detail()), /Initial patch/)
  app.unmount()
  console.log('diff-timeline contract and Vue interaction verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
