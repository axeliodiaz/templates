const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const Vue = require('vue')
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
const base = '.vitepress/theme/filter-menu/'
const source = read(base + 'MarginFilterMenu.vue')
const fixture = JSON.parse(read(base + 'filter-menu.json'))
const doc = read(base + 'MarginFilterMenuDoc.vue')
const agent = read('margin/agent-instructions/filter-menu.md')
const css = read('.vitepress/theme/margin-filter-menu.css')

async function main() {
  assert.equal(fixture.type, 'filter-menu')
  const { FILTER_MENU_SCHEMA } = await import(pathToFileURL(path.join(__dirname, '../.vitepress/theme/margin-example-schemas.mjs')).href)
  assert.deepEqual(FILTER_MENU_SCHEMA.map((row) => row.field).sort(), Object.keys(fixture).sort())
  assert.deepEqual(fixture.groups.map((group) => group.key), ['status', 'owner', 'source'])
  assert.equal(new Set(fixture.items.map((item) => item.id)).size, fixture.items.length)
  for (const group of fixture.groups) {
    const values = group.options.map((option) => option.value)
    assert.equal(values.filter((value) => value === null).length, 1)
    assert.equal(new Set(values).size, values.length)
    assert.ok(values.includes(fixture.initialFilters[group.key]))
    for (const item of fixture.items) {
      assert.ok(values.includes(item[group.key]) && item[group.key] !== null)
      for (const field of ['id', 'title', 'context']) assert.ok(item[field])
    }
  }
  const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  for (const text of [doc, agent]) {
    let previous = -1
    for (const heading of headings) {
      const position = text.indexOf(heading)
      assert.ok(position > previous, `Missing or unordered section: ${heading}`)
      previous = position
    }
    for (const term of ['initialFilters', 'visibleIds', 'Escape', 'var(--motion-duration)', 'prefers-reduced-motion: reduce']) assert.ok(text.includes(term), term)
    assert.doesNotMatch(text, /MarginAffectUiPattern/)
  }
  assert.match(read('margin/filter-menu.md'), /theme\/filter-menu\/MarginFilterMenuDoc.vue/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/filter-menu/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-filter-menu.css'/)
  assert.match(doc, /MarginExampleTabs/)
  assert.match(doc, /FILTER_MENU_SCHEMA/)
  assert.match(read(base + 'MarginFilterMenuDemo.vue'), /marginGuidePreviewDark/)
  for (const token of ['--surface', '--bg', '--ink', '--muted', '--line', '--soft']) assert.ok(css.includes(`var(${token},`))
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  assert.match(css, /var\(--motion-duration\)/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /max-width: 560px/)
  assert.match(css, /\.lab-dark \.mg-fm/)
  for (const attribute of ['aria-expanded', 'aria-controls', 'useId()', 'type="radio"', '<fieldset', '<legend', 'aria-live="polite"', '@keydown.esc', '@focusout', 'Remove ${chip.groupLabel}']) assert.ok(source.includes(attribute), attribute)
  assert.match(source, /document\.removeEventListener\('pointerdown', outside\)/)

  // Compile every new SFC, including its template, rather than only matching source text.
  for (const file of ['MarginFilterMenu.vue', 'MarginFilterMenuDemo.vue', 'MarginFilterMenuDoc.vue']) {
    const { descriptor, errors } = parse(read(base + file))
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: file })
    const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file, compilerOptions: { bindingMetadata: script.bindings } })
    assert.deepEqual(template.errors, [], `${file} template must compile`)
  }

  // Run the actual compiled setup in a renderer; verify filtering and event payloads.
  const descriptor = parse(source).descriptor
  const motionStub = require('./margin-example-motion-stub.cjs')
  const script = motionStub.stripMotionSetup(compileScript(descriptor, { id: 'filter-menu', genDefaultAs: 'component' }).content)
    .replace(/import \{([^}]+)\} from '\.\.\/margin-example-motion\.mjs'\n/, '')
    .replace(/import \{([^}]+)\} from 'vue'/, 'const {$1} = Vue')
    .replace(/import defaultDefinition from '.\/filter-menu.json'/, '')
  const component = new Function('Vue', 'defaultDefinition', 'motionStub', `${script}\nreturn component`)(Vue, fixture, motionStub)
  component.render = () => null
  const documentBefore = global.document
  const listeners = new Set()
  global.document = {
    addEventListener: (event, handler) => { assert.equal(event, 'pointerdown'); listeners.add(handler) },
    removeEventListener: (event, handler) => { assert.equal(event, 'pointerdown'); listeners.delete(handler) },
  }
  const renderer = Vue.createRenderer({
    createComment: () => ({}), insert() {}, remove() {}, parentNode() {}, nextSibling() {},
    createElement: () => ({}), createText: () => ({}), setText() {}, setElementText() {}, patchProp() {},
  })
  const definition = Vue.shallowRef(fixture)
  const events = []
  let instance
  const app = renderer.createApp({ render: () => Vue.h(component, { ref: (value) => { instance = value }, definition: definition.value, onChange: (payload) => events.push(payload) }) })
  try {
    app.mount({})
    const state = instance.$.setupState
    assert.equal(listeners.size, 1)
    assert.equal(events.length, 0)
    assert.equal(state.active.length, 3)
    assert.deepEqual(state.results.map((item) => item.id), ['TASK-284', 'TASK-291'])
    state.select('status', 'blocked')
    assert.deepEqual(events.at(-1).visibleIds, ['TASK-302'])
    const snapshot = events.at(-1).filters
    state.select('source', 'general-tasks')
    assert.equal(state.results.length, 0)
    assert.deepEqual(events.at(-1).visibleIds, [])
    assert.equal(snapshot.source, 'clickup', 'Emitted filters must be a detached snapshot')
    let focused = 0
    state.trigger = { focus: () => focused++ }
    await state.remove('source')
    assert.equal(state.filters.source, null)
    assert.equal(state.active.length, 2)
    assert.equal(focused, 1)
    await state.clear()
    assert.equal(state.active.length, 0)
    assert.equal(state.results.length, fixture.items.length)
    assert.ok(Object.values(events.at(-1).filters).every((value) => value === null))
    let radioFocused = false
    state.panel = { querySelector: () => ({ focus: () => { radioFocused = true } }) }
    await state.toggle()
    assert.equal(state.open, true)
    assert.ok(radioFocused)
    let prevented = false
    state.escape({ preventDefault: () => { prevented = true }, stopPropagation() {} })
    assert.ok(prevented)
    assert.equal(state.open, false)
    await state.toggle()
    state.root = { contains: () => false }
    state.outside({ target: {} })
    assert.equal(state.open, false)
    await state.toggle()
    state.focusout({ relatedTarget: {} })
    assert.equal(state.open, false)
    await state.toggle()
    definition.value = { ...fixture, initialFilters: {} }
    await Vue.nextTick()
    assert.equal(state.open, false)
    assert.equal(state.results.length, fixture.items.length)
    assert.equal(state.active.length, 0)
  } finally {
    app.unmount()
    assert.equal(listeners.size, 0)
    if (documentBefore === undefined) delete global.document
    else global.document = documentBefore
  }
  console.log('filter-menu contract and interaction verification: PASS')
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
