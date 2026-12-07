const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const vue = require('vue')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const dir = '.vitepress/theme/usage-meter/'
const definition = JSON.parse(read(`${dir}usage-meter.json`))
const source = read(`${dir}MarginUsageMeter.vue`)
const doc = read(`${dir}MarginUsageMeterDoc.vue`)
const agent = read('margin/agent-instructions/usage-meter.md')

async function main() {
  assert.equal(definition.type, 'usage-meter')
  for (const key of ['windows', 'agents']) {
    assert.ok(definition[key].length)
    assert.equal(new Set(definition[key].map(item => item.id)).size, definition[key].length)
  }
  for (const item of definition.windows) {
    assert.ok(item.label && item.unit && item.reset)
    assert.ok(Number.isFinite(item.used) && item.used >= 0)
    assert.ok(Number.isFinite(item.limit) && item.limit > 0)
    assert.ok(item.warningAt >= 0 && item.warningAt <= 1)
    for (const entry of definition.agents) {
      assert.ok(entry.label && entry.detail)
      assert.ok(Number.isFinite(entry.costs[item.id]) && entry.costs[item.id] > 0)
    }
  }
  const { USAGE_METER_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  assert.deepEqual(USAGE_METER_SCHEMA.map(item => item.field).sort(), Object.keys(definition).sort())
  const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  for (const text of [doc, agent]) {
    let previous = -1
    for (const heading of headings) {
      const position = text.indexOf(text === doc ? `>${heading}</h2>` : `## ${heading}\n`)
      assert.ok(position > previous, `Missing or out-of-order section: ${heading}`)
      previous = position
    }
    assert.match(text, /var\(--motion-duration\)/)
    assert.match(text, /prefers-reduced-motion: reduce/)
    assert.doesNotMatch(text, /MarginAffectUiPattern/)
  }
  assert.match(read('margin/usage-meter.md'), /theme\/usage-meter\/MarginUsageMeterDoc.vue/)
  assert.match(read('margin/usage-meter.md'), /https:\/\/templates.axeldiaz.com\/margin\/usage-meter/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/usage-meter/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-usage-meter.css'/)
  const css = read('.vitepress/theme/margin-usage-meter.css')
  for (const token of ['surface', 'soft', 'line', 'ink', 'muted', 'motion-duration']) assert.ok(css.includes(`var(--${token}`))
  assert.match(css, /outline: 2px solid #6389ea; outline-offset: 3px/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /max-width: 860px/)
  assert.match(css, /max-width: 560px/)
  for (const attr of ['role="meter"', ':aria-valuenow=', ':aria-valuemax=', ':aria-valuetext=', ':aria-pressed=', ':disabled="!canRun"', 'aria-live="polite"']) assert.ok(source.includes(attr), attr)
  assert.match(doc, /MarginExampleTabs/)
  assert.match(doc, /USAGE_METER_SCHEMA/)

  // Compile every new SFC, including its template, with the actual Vue compiler.
  let script
  for (const file of ['MarginUsageMeter.vue', 'MarginUsageMeterDemo.vue', 'MarginUsageMeterDoc.vue']) {
    const filename = path.join(root, dir, file)
    const parsed = parse(read(`${dir}${file}`), { filename })
    assert.deepEqual(parsed.errors, [])
    const compiled = compileScript(parsed.descriptor, { id: file })
    const template = compileTemplate({ source: parsed.descriptor.template.content, filename, id: file,
      compilerOptions: { bindingMetadata: compiled.bindings } })
    assert.deepEqual(template.errors, [])
    if (file === 'MarginUsageMeter.vue') script = compiled.content
  }
  // Exercise the compiled setup with Vue reactivity, without duplicating its calculations.
  const motionStub = require('./margin-example-motion-stub.cjs')
  const context = { ...vue, ...motionStub, usageMeterDef: definition, module: { exports: {} } }
  vm.runInNewContext(script.replace(/^import .*$/gm, '').replace('export default', 'module.exports ='), context)
  const component = context.module.exports
  const events = []
  const props = vue.reactive({ definition: structuredClone(definition) })
  const scope = vue.effectScope()
  const state = scope.run(() => component.setup(props, { expose() {}, emit: (...args) => events.push(args) }))
  const plain = (value) => JSON.parse(JSON.stringify(value))
  assert.equal(state.capacity.value, 4)
  assert.equal(state.canRun.value, true)
  assert.equal(state.state(state.selected.value), 'Healthy')
  state.windowId.value = 'hour'
  assert.equal(state.state(state.selected.value), 'Near limit')
  state.windowId.value = 'today'
  state.batch.value = 4
  assert.equal(state.canRun.value, true, 'exact limit is allowed')
  state.plan()
  assert.equal(events[0][0], 'plan')
  assert.equal(events[0][1].windows.find(item => item.id === 'hour').projected, 1000)
  assert.equal(state.usage.value.hour, 840, 'planning does not consume quota')
  state.simulate()
  assert.equal(state.usage.value.today, 22)
  assert.equal(state.usage.value.hour, 1000)
  assert.equal(state.usage.value.burst, 10)
  state.windowId.value = 'hour'
  assert.equal(state.state(state.selected.value), 'Exhausted')
  assert.equal(state.canRun.value, false)
  const count = events.length
  state.plan(); state.simulate()
  assert.equal(events.length, count, 'disabled action handlers also guard emissions')
  assert.equal(props.definition.windows[0].used, 18, 'definition remains immutable')
  state.reset()
  assert.equal(state.windowId.value, 'today')
  assert.equal(state.batch.value, 1)
  assert.equal(events.at(-1)[0], 'reset')
  assert.deepEqual(plain(state.usage.value), { today: 18, hour: 840, burst: 6 })
  state.agentId.value = 'resolve'
  state.batch.value = 2
  assert.equal(state.canRun.value, false, 'unselected hour and burst windows block the batch')
  assert.deepEqual(plain(state.blockers.value.map(item => item.id)), ['hour', 'burst'])
  for (const invalid of [0, 9, 1.5, NaN]) {
    state.batch.value = invalid
    assert.equal(state.canRun.value, false)
  }
  state.batch.value = 1
  delete props.definition.agents[0].costs.hour
  await vue.nextTick()
  assert.equal(state.canRun.value, false, 'missing costs never permit scheduling')
  props.definition = structuredClone(definition)
  props.definition.windows[0].used = 30
  await vue.nextTick()
  assert.equal(state.selected.value.used, 30, 'fresh definitions reconcile usage')
  assert.equal(state.percentage(state.selected.value), 100)
  assert.equal(state.selected.value.remaining, 0)
  props.definition = { ...structuredClone(definition), windows: [], agents: [] }
  await vue.nextTick()
  assert.equal(state.selected.value, undefined)
  assert.equal(state.canRun.value, false)
  scope.stop()
  console.log('usage-meter contract and reactive behavior verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
