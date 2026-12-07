const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const vue = require('vue')
const motionStub = require('./margin-example-motion-stub.cjs')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const dir = '.vitepress/theme/progress-tracker/'
const definition = JSON.parse(read(dir + 'progress-tracker.json'))
const source = read(dir + 'MarginProgressTracker.vue')
const doc = read(dir + 'MarginProgressTrackerDoc.vue')
const agents = read('margin/agent-instructions/progress-tracker.md')
const css = read('.vitepress/theme/margin-progress-tracker.css')

async function main() {
  assert.equal(definition.type, 'progress-tracker')
  const checks = definition.environment.checks
  assert.equal(new Set(checks.map(check => check.id)).size, checks.length)
  assert.equal(checks.filter(check => check.status === 'ready').length, 5)
  for (const check of checks) {
    for (const key of ['id', 'label', 'tool', 'detail', 'instruction', 'readyDetail', 'usedBy']) assert.ok(typeof check[key] === 'string' && check[key].length)
    assert.ok(['ready', 'blocked', 'pending'].includes(check.status))
    assert.ok(['ready', 'blocked'].includes(check.result))
  }
  const schema = (await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')).href)).PROGRESS_TRACKER_SCHEMA
  for (const { field } of schema) {
    const keys = field.replaceAll('[]', '').split('.')
    let value = definition
    for (const key of keys) value = (Array.isArray(value) ? value[0] : value)[key]
    assert.notEqual(value, undefined, field)
  }
  for (const id of ['preview-code', 'when-to-use', 'when-not-to-use', 'installation', 'usage', 'api-reference', 'keyboard-interactions', 'accessibility', 'motion', 'responsive-behavior', 'notes-for-ai']) assert.ok(doc.includes(`id="${id}"`), id)
  assert.equal((agents.match(/^## /gm) || []).length, 11)
  for (const text of ['var(--motion-duration)', 'prefers-reduced-motion: reduce']) {
    assert.ok(css.includes(text)); assert.ok(doc.includes(text)); assert.ok(agents.includes(text))
  }
  for (const text of ['outline: 2px solid #6389ea', 'outline-offset: 3px', 'max-width: 860px', 'max-width: 560px', 'var(--surface', 'var(--ink']) assert.ok(css.includes(text))
  for (const text of ['aria-pressed', 'aria-live="polite"', 'aria-atomic="true"', '<progress', 'role="status"', ':disabled=']) assert.ok(source.includes(text))
  assert.ok(!source.includes('MarginAffectUiPattern'))
  assert.ok(read('margin/progress-tracker.md').includes('theme/progress-tracker/MarginProgressTrackerDoc.vue'))
  assert.ok(read('.vitepress/theme/index.ts').includes("import './margin-progress-tracker.css'"))
  assert.ok(doc.includes('MarginExampleTabs') && doc.includes('PROGRESS_TRACKER_SCHEMA'))
  assert.ok(read(dir + 'MarginProgressTrackerDemo.vue').includes('marginGuidePreviewDark'))

  // Compile real SFCs; run the component in Vue's renderer to exercise state and events.
  let component
  for (const file of ['MarginProgressTracker.vue', 'MarginProgressTrackerDemo.vue', 'MarginProgressTrackerDoc.vue']) {
    const { descriptor, errors } = parse(read(dir + file))
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: file })
    const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file, compilerOptions: { bindingMetadata: script.bindings } })
    assert.deepEqual(template.errors, [])
    if (file === 'MarginProgressTracker.vue') {
      const js = script.content
        .replace(/import \{([^}]+)\} from '\.\.\/margin-example-motion\.mjs'\n/, '')
        .replace(/import \{([^}]+)\} from 'vue'/, 'const {$1} = vue')
        .replace("import progressTrackerDef from './progress-tracker.json'", 'const progressTrackerDef = definition')
        .replace('export default', 'return')
        .replace('useMarginExampleMotion(root)', 'motionStub.useMarginExampleMotion(root)')
        .replace('useMgTweenedNumber(', 'motionStub.useMgTweenedNumber(')
      component = new Function('vue', 'definition', 'motionStub', js)(vue, definition, motionStub)
      component.render = () => null
    }
  }
  const renderer = vue.createRenderer({
    createElement: () => ({}), createText: () => ({}), createComment: () => ({}),
    setText() {}, setElementText() {}, parentNode() {}, nextSibling() {}, insert() {}, remove() {}, patchProp() {},
  })
  const input = JSON.parse(JSON.stringify(definition))
  const props = vue.reactive({ definition: input })
  const events = []
  const app = renderer.createApp({ render: () => vue.h(component, { ...props, onCheck: event => events.push(['check', event]), onComplete: event => events.push(['complete', event]), onReset: event => events.push(['reset', event]) }) })
  const vm = app.mount({})
  const state = vm.$.subTree.component.setupState
  assert.equal(state.readyCount, 5)
  assert.equal(state.percent, 71)
  assert.equal(state.selectedId, 'simulator')
  state.runChecks()
  assert.equal(state.blockedCount, 2)
  assert.equal(events.at(-1)[1].checks.length, 7)
  assert.equal(state.checks.find(check => check.id === 'dependencies').status, 'blocked')
  state.repair()
  assert.equal(state.readyCount, 6)
  state.selectedId = 'dependencies'
  state.repair()
  assert.equal(state.percent, 100)
  assert.equal(state.allReady, true)
  assert.deepEqual(events.at(-1), ['complete', { environmentId: 'relay-local', readyCount: 7 }])
  state.repair(); state.runChecks()
  assert.equal(events.filter(([name]) => name === 'complete').length, 1)
  assert.deepEqual(input, definition, 'fixture must stay immutable')
  state.reset()
  assert.equal(state.readyCount, 5)
  assert.equal(state.selectedId, 'simulator')
  assert.equal(events.at(-1)[0], 'reset')
  props.definition = { type: 'progress-tracker', environment: { id: 'empty', title: 'Empty', subtitle: '', checks: [] } }
  await vue.nextTick()
  assert.equal(state.readyCount, 0)
  assert.equal(state.percent, 0)
  assert.equal(state.allReady, false)
  assert.equal(state.selected, undefined)
  state.repair(); state.runChecks()
  assert.equal(events.filter(([name]) => name === 'complete').length, 1)
  props.definition = JSON.parse(JSON.stringify(definition))
  await vue.nextTick()
  props.definition.environment.checks[0].status = 'blocked'
  await vue.nextTick()
  assert.equal(state.readyCount, 4, 'deep fixture edits reset the snapshot')
  app.unmount()
  console.log('progress-tracker contract and state verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
