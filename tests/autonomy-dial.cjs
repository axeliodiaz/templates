const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const { transformSync } = require('esbuild')
const { createRenderer, h, nextTick, reactive } = require('vue')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const dir = '.vitepress/theme/autonomy-dial/'
const fixture = JSON.parse(read(`${dir}autonomy-dial.json`))

async function verify() {
  assert.equal(fixture.type, 'autonomy-dial')
  assert.deepEqual(fixture.modes.map((mode) => mode.id), ['dry-run', 'assisted', 'live'])
  assert.deepEqual(fixture.modes.map((mode) => mode.label), ['Dry run', 'Assisted', 'Live'])
  for (const field of ['id', 'repository', 'pr', 'title', 'worktree', 'rulesEnabled', 'checks']) assert.ok(fixture.run[field])
  for (const mode of fixture.modes) {
    for (const field of ['label', 'tagline', 'summary', 'warning']) assert.equal(typeof mode[field], 'string')
    assert.ok(mode.actions.length)
    for (const action of mode.actions) assert.ok(action.label && action.policy)
  }
  assert.ok(fixture.guardrails.length)
  assert.equal(new Set(fixture.guardrails.map((rule) => rule.id)).size, fixture.guardrails.length)
  for (const rule of fixture.guardrails) {
    assert.ok(rule.id && rule.label && rule.detail)
    assert.equal(typeof rule.passed, 'boolean')
  }
  const { AUTONOMY_DIAL_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  for (const { field } of AUTONOMY_DIAL_SCHEMA) {
    let value = fixture
    for (const segment of field.split('.')) {
      value = value[segment.replace('[]', '')]
      if (segment.endsWith('[]')) value = value[0]
    }
    assert.notEqual(value, undefined, `Schema field ${field} exists`)
  }
  for (const field of ['type', 'run', 'modes', 'modes[].actions', 'guardrails']) assert.ok(AUTONOMY_DIAL_SCHEMA.some((row) => row.field === field))
  const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  for (const file of [`${dir}MarginAutonomyDialDoc.vue`, 'margin/agent-instructions/autonomy-dial.md']) {
    const source = read(file)
    let previous = -1
    for (const heading of headings) {
      const index = source.indexOf(heading)
      assert.ok(index > previous, `${file}: ${heading} in order`)
      previous = index
    }
    for (const text of ['runId', 'previousMode', 'acknowledged', 'guardrails', 'prefers-reduced-motion: reduce', 'var(--motion-duration)']) assert.ok(source.includes(text), `${file}: documents ${text}`)
    assert.doesNotMatch(source, /MarginAffectUiPattern/)
  }
  assert.match(read('margin/autonomy-dial.md'), /theme\/autonomy-dial\/MarginAutonomyDialDoc.vue/)
  assert.match(read('margin/autonomy-dial.md'), /https:\/\/templates.axeldiaz.com\/margin\/autonomy-dial/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/autonomy-dial/)
  assert.match(read(`${dir}MarginAutonomyDialDoc.vue`), /MarginExampleTabs/)
  assert.match(read(`${dir}MarginAutonomyDialDemo.vue`), /marginGuidePreviewDark/)
  const css = read('.vitepress/theme/margin-autonomy-dial.css')
  for (const token of ['--surface', '--ink', '--muted', '--line', '--soft', '--motion-duration']) assert.ok(css.includes(token))
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /max-width: 860px/)
  assert.match(css, /max-width: 560px/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-autonomy-dial.css'/)
  const source = read(`${dir}MarginAutonomyDial.vue`)
  assert.match(source, /<fieldset/)
  assert.match(source, /<legend/)
  assert.match(source, /type="radio"/)
  assert.match(source, /useId\(\)/)
  assert.match(source, /aria-live="polite"/)
  assert.match(source, /:disabled="!canApply"/)
  assert.doesNotMatch(source, /fetch\(|window\.addEventListener|MarginAffectUiPattern/)

  // Compile each SFC; exercise the actual component setup with Vue reactivity.
  let compiled
  for (const name of ['MarginAutonomyDial', 'MarginAutonomyDialDemo', 'MarginAutonomyDialDoc']) {
    const filename = path.join(root, dir, `${name}.vue`)
    const { descriptor, errors } = parse(read(`${dir}${name}.vue`), { filename })
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: name })
    const template = compileTemplate({ source: descriptor.template.content, filename, id: name, compilerOptions: { bindingMetadata: script.bindings } })
    assert.deepEqual(template.errors, [])
    if (name === 'MarginAutonomyDial') compiled = { filename, script }
  }
  const js = transformSync(compiled.script.content, { format: 'cjs' }).code
  const module = { exports: {} }
  new Function('require', 'module', 'exports', js)(createRequire(compiled.filename), module, module.exports)
  const component = module.exports.default
  let state
  const originalSetup = component.setup
  component.setup = (props, ctx) => { state = originalSetup(props, ctx); return () => null }
  const renderer = createRenderer({
    createComment: () => ({}), insert() {}, remove() {}, parentNode() {}, nextSibling() {},
  })
  const events = []
  const props = reactive({ definition: structuredClone(fixture), onApply: (event) => events.push(event) })
  const app = renderer.createApp({ render: () => h(component, props) })
  app.mount({})
  assert.equal(state.selectedId.value, 'dry-run')
  assert.equal(state.appliedId.value, 'dry-run')
  assert.equal(state.canApply.value, false)
  state.selectMode('live')
  assert.equal(state.canApply.value, false)
  state.applyMode()
  assert.equal(events.length, 0)
  state.acknowledged.value = true
  assert.equal(state.canApply.value, true)
  state.applyMode()
  assert.deepEqual(events[0], { runId: fixture.run.id, previousMode: 'dry-run', mode: 'live', acknowledged: true })
  assert.equal(state.acknowledged.value, false)
  state.selectMode('assisted')
  assert.equal(state.appliedId.value, 'live', 'Selection does not apply')
  state.discard()
  assert.equal(state.selectedId.value, 'live')
  assert.equal(events.length, 1, 'Discard does not emit')
  state.selectMode('assisted')
  state.applyMode()
  assert.equal(events[1].mode, 'assisted')
  assert.equal(events[1].acknowledged, false)
  state.selectMode('live')
  state.acknowledged.value = true
  props.definition.guardrails[0].passed = false
  assert.equal(state.canApply.value, false, 'Live blocked even after acknowledgment')
  state.applyMode()
  assert.equal(events.length, 2)
  state.selectMode('dry-run')
  assert.equal(state.acknowledged.value, false, 'Selection clears acknowledgment')
  assert.equal(state.canApply.value, true, 'Can downgrade with a failed safeguard')
  state.applyMode()
  assert.equal(events[2].previousMode, 'assisted')
  assert.equal(events[2].mode, 'dry-run')
  state.applyMode()
  assert.equal(events.length, 3, 'No repeated apply when unchanged')
  state.selectMode('invalid')
  assert.equal(state.selectedId.value, 'dry-run')
  state.selectMode('assisted')
  state.applyMode()
  props.definition = structuredClone(fixture)
  await nextTick()
  assert.equal(state.selectedId.value, 'dry-run')
  assert.equal(state.appliedId.value, 'dry-run')
  assert.equal(state.acknowledged.value, false)
  app.unmount()
  console.log('autonomy-dial contract and behavior verification: PASS')
}
verify().catch((error) => { console.error(error); process.exitCode = 1 })
