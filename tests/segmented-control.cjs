const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript } = require('@vue/compiler-sfc')
const { transformSync } = require('esbuild')
const Module = require('node:module')
const { createRenderer, h, nextTick, ref } = require('vue')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const folder = '.vitepress/theme/segmented-control/'
const definition = JSON.parse(read(folder + 'segmented-control.json'))
const doc = read(folder + 'MarginSegmentedControlDoc.vue')
const agent = read('margin/agent-instructions/segmented-control.md')
const css = read('.vitepress/theme/margin-segmented-control.css')
const source = read(folder + 'MarginSegmentedControl.vue')
if (!global.MutationObserver) {
  global.MutationObserver = class { observe() {} disconnect() {} }
}
if (!global.matchMedia) {
  global.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
}
const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
for (const text of [doc, agent]) {
  let previous = -1
  for (const heading of headings) {
    const index = text.indexOf(heading)
    assert.ok(index > previous, `Missing or unordered heading: ${heading}`)
    previous = index
  }
  assert.doesNotMatch(text, /MarginAffectUiPattern/)
}
assert.match(read('margin/segmented-control.md'), /theme\/segmented-control\/MarginSegmentedControlDoc.vue/)
assert.match(read('.vitepress/theme/index.ts'), /import '.\/margin-segmented-control.css'/)
assert.match(doc, /MarginExampleTabs/)
assert.match(doc, /SEGMENTED_CONTROL_SCHEMA/)
assert.match(read(folder + 'MarginSegmentedControlDemo.vue'), /marginGuidePreviewDark/)
assert.match(css, /outline: 2px solid #6389ea/)
assert.match(css, /outline-offset: 3px/)
assert.match(css, /var\(--surface/)
assert.match(css, /var\(--motion-duration\)/)
assert.match(css, /prefers-reduced-motion: reduce/)
assert.match(css, /max-width: 860px/)
assert.match(css, /max-width: 560px/)
assert.match(css, /min-height: 44px/)
assert.equal(definition.type, 'segmented-control')
assert.equal(new Set(definition.groups.map((g) => g.id)).size, definition.groups.length)
for (const group of definition.groups) {
  assert.equal(new Set(group.options.map((o) => o.id)).size, group.options.length)
  assert.ok(group.options.some((o) => o.id === group.selected && !o.disabled))
  for (const option of group.options) {
    for (const key of ['id', 'label', 'title', 'summary']) assert.ok(option[key])
    assert.ok(Array.isArray(option.items))
    if (option.count !== undefined) assert.ok(Number.isInteger(option.count) && option.count >= 0)
  }
}

// Compile and mount the real Vue component in a minimal host to exercise events,
// focus targets, emitted payloads, independent selections and definition updates.
function compile(file) {
  const filename = path.join(root, folder, file)
  const { descriptor, errors } = parse(read(folder + file), { filename })
  assert.deepEqual(errors, [])
  const script = compileScript(descriptor, { id: 'segmented-control-test', inlineTemplate: true })
  const compiled = new Module(filename, module)
  compiled.filename = filename
  compiled.paths = Module._nodeModulePaths(path.dirname(filename))
  compiled._compile(transformSync(script.content, { format: 'cjs' }).code, filename)
  return compiled.exports.default
}
const component = compile('MarginSegmentedControl.vue')
// Also ensure the demo and all eleven documentation sections compile as Vue.
for (const file of ['MarginSegmentedControlDoc.vue', 'MarginSegmentedControlDemo.vue']) {
  const { descriptor, errors } = parse(read(folder + file))
  assert.deepEqual(errors, [])
  compileScript(descriptor, { id: file, inlineTemplate: true })
}
function node(type, text = '') {
  return { type, tagName: type.toUpperCase(), text, props: {}, children: [], parent: null,
    addEventListener() {}, removeEventListener() {},
    get options() { return this.children },
  }
}
const renderer = createRenderer({
  createElement: (type) => node(type), createText: (text) => node('#text', text),
  createComment: (text) => node('#comment', text),
  setText: (el, text) => { el.text = text }, setElementText: (el, text) => { el.text = text; el.children = [] },
  patchProp: (el, key, old, value) => { el.props[key] = value },
  insert(el, parent, anchor = null) {
    if (el.parent) el.parent.children.splice(el.parent.children.indexOf(el), 1)
    const index = anchor ? parent.children.indexOf(anchor) : -1
    parent.children.splice(index < 0 ? parent.children.length : index, 0, el)
    el.parent = parent
  },
  remove(el) { el.parent.children.splice(el.parent.children.indexOf(el), 1); el.parent = null },
  parentNode: (el) => el.parent,
  nextSibling: (el) => el.parent?.children[el.parent.children.indexOf(el) + 1],
})
function all(el, predicate) { return [...(predicate(el) ? [el] : []), ...el.children.flatMap((child) => all(child, predicate))] }
async function run() {
  const { SEGMENTED_CONTROL_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  assert.deepEqual(SEGMENTED_CONTROL_SCHEMA.map((row) => row.field), ['type', 'meta', 'groups', 'groups[].options', 'footerNote'])
  const current = ref(structuredClone(definition))
  const events = []
  const container = node('root')
  const app = renderer.createApp({ render: () => h('div', [h(component, { definition: current.value, onChange: (event) => events.push(event) }), h(component)]) })
  app.mount(container)
  const radios = () => all(container, (el) => el.props.role === 'radio')
  const radio = (suffix) => radios().find((el) => el.props.id.endsWith(suffix))
  const selected = () => radios().filter((el) => el.props['aria-checked'])
  assert.equal(selected().length, 6)
  assert.equal(radios().filter((el) => el.props.tabindex === 0).length, 6)
  assert.equal(new Set(radios().map((el) => el.props.id)).size, radios().length, 'Instance IDs must be unique')
  for (const el of radios()) assert.ok(all(container, (n) => n.props.id === el.props['aria-controls']).length === 1)
  const densityControl = all(container, (el) => el.type === 'select')[0]
  densityControl.props['onUpdate:modelValue']('Compact')
  await nextTick()
  assert.ok(all(container, (el) => String(el.props.class).includes('mg-sc--compact')).length === 1)
  const countsControl = all(container, (el) => el.type === 'input')[0]
  const countBadges = () => all(container, (el) => el.props.class === 'mg-sc__count').length
  const initialCountBadges = countBadges()
  countsControl.props['onUpdate:modelValue'](false)
  await nextTick()
  assert.equal(countBadges(), initialCountBadges / 2, 'Count visibility belongs to each instance')
  let focused
  global.document = { getElementById: (id) => ({ focus: () => { focused = id } }) }
  async function key(suffix, key) {
    const el = radio(suffix)
    let prevented = false
    await el.props.onKeydown({ key, preventDefault: () => { prevented = true } })
    await nextTick()
    assert.ok(prevented)
  }
  await key('hoy-overview', 'ArrowRight')
  assert.ok(radio('hoy-queue').props['aria-checked'])
  assert.equal(focused, radio('hoy-queue').props.id)
  assert.deepEqual(events.at(-1), { groupId: 'hoy', optionId: 'queue' })
  assert.ok(radio('session-preview').props['aria-checked'], 'Other groups preserve selection')
  await key('hoy-queue', 'End')
  assert.ok(radio('hoy-risks').props['aria-checked'])
  assert.ok(all(container, (el) => el.text === 'Nothing needs your attention here.').length)
  await key('hoy-risks', 'ArrowDown')
  assert.ok(radio('hoy-overview').props['aria-checked'], 'Arrows wrap')
  await key('inbox-all', 'ArrowLeft')
  assert.ok(radio('inbox-mine').props['aria-checked'], 'Disabled options are skipped')
  await key('inbox-mine', 'Home')
  assert.ok(radio('inbox-all').props['aria-checked'])
  assert.ok(radio('inbox-archived').props.disabled)
  radio('inbox-archived').props.onClick()
  await nextTick()
  assert.ok(radio('inbox-all').props['aria-checked'])
  radio('session-code').props.onClick()
  await nextTick()
  assert.ok(radio('session-code').props['aria-checked'])
  const eventCount = events.length
  radio('session-code').props.onClick()
  assert.equal(events.length, eventCount, 'Reselection emits nothing')
  current.value = { ...definition, groups: [{ ...definition.groups[0], selected: 'missing' }] }
  await nextTick()
  assert.ok(radio('hoy-overview').props['aria-checked'], 'Invalid selection falls back')
  current.value.groups[0].options.forEach((option) => { option.disabled = true })
  await nextTick()
  assert.equal(selected().length, 3, 'Fully disabled group has no selection; second instance stays selected')
  for (const el of radios()) assert.equal(all(container, (n) => n.props.id === el.props['aria-controls']).length, 1)
  current.value = { ...definition, groups: [{ ...definition.groups[0], options: [] }] }
  await nextTick()
  assert.ok(all(container, (el) => el.text === 'No views available.').length)

  app.unmount()
  delete global.document
  console.log('segmented-control contract and interaction verification: PASS')
}
run().catch((error) => { console.error(error); process.exitCode = 1 })
