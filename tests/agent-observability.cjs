const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const dir = '.vitepress/theme/agent-observability/'
const fixture = JSON.parse(read(dir + 'agent-observability.json'))
const component = read(dir + 'MarginAgentObservability.vue')
const doc = read(dir + 'MarginAgentObservabilityDoc.vue')
const agent = read('margin/agent-instructions/agent-observability.md')
const css = read('.vitepress/theme/margin-agent-observability.css')
assert.equal(fixture.type, 'agent-observability')
assert.ok(fixture.runs.length >= 2)
assert.equal(new Set(fixture.runs.map(run => run.id)).size, fixture.runs.length)
for (const run of fixture.runs) {
  assert.ok(run.durationMs > 0)
  assert.equal(new Set(run.spans.map(span => span.id)).size, run.spans.length)
  let end = 0
  for (const span of run.spans) {
    assert.equal(span.startMs, end, 'leaf spans partition the run without gaps or overlap')
    for (const key of ['durationMs', 'costUsd', 'tokens']) assert.ok(Number.isFinite(span[key]) && span[key] >= 0)
    assert.ok(Number.isInteger(span.tokens))
    for (const key of ['id', 'name', 'phase', 'kind', 'detail', 'status']) assert.equal(typeof span[key], 'string')
    end += span.durationMs
  }
  assert.equal(end, run.durationMs)
}
const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
for (const text of [doc, agent]) {
  let previous = -1
  for (const heading of headings) {
    const next = text.indexOf(heading)
    assert.ok(next > previous, heading)
    previous = next
  }
  assert.match(text, /prefers-reduced-motion: reduce/)
  assert.match(text, /var\(--motion-duration\)/)
  assert.match(text, /select-span/)
}
assert.match(read('margin/agent-observability.md'), /theme\/agent-observability\/MarginAgentObservabilityDoc.vue/)
assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-agent-observability.css'/)
assert.match(doc, /MarginExampleTabs/)
assert.match(doc, /AGENT_OBSERVABILITY_SCHEMA/)
assert.match(read(dir + 'MarginAgentObservabilityDemo.vue'), /marginGuidePreviewDark/)
assert.doesNotMatch(component + doc + agent, /MarginAffectUi/)
for (const attribute of ['aria-pressed', 'aria-live="polite"', 'aria-hidden="true"', 'role="status"', '<select', 'No recorded runs', 'No spans in this phase']) assert.ok(component.includes(attribute), attribute)
assert.match(css, /outline: 2px solid #6389ea/)
assert.match(css, /outline-offset: 3px/)
assert.match(css, /var\(--surface/)
assert.match(css, /var\(--motion-duration\)/)
assert.match(css, /prefers-reduced-motion: reduce/)
assert.match(css, /max-width: 860px/)

// Exercise the actual setup script with Vue reactivity, including replacement fixtures.
const vue = require('vue')
const { parse, compileScript } = require('@vue/compiler-sfc')
for (const name of ['MarginAgentObservability', 'MarginAgentObservabilityDemo', 'MarginAgentObservabilityDoc']) {
  const { descriptor, errors } = parse(read(dir + name + '.vue'))
  assert.deepEqual(errors, [])
  assert.doesNotThrow(() => compileScript(descriptor, { id: name, inlineTemplate: true }))
}
const motionStub = require('./margin-example-motion-stub.cjs')
const setup = motionStub.stripMotionSetup(parse(component).descriptor.scriptSetup.content.replace(/^import .*$/gm, ''))
const props = vue.reactive({ definition: structuredClone(fixture) })
const events = []
const context = {
  ...vue, ...motionStub, fixture, defineProps: () => props,
  defineEmits: () => (...args) => events.push(args),
}
vm.createContext(context)
vm.runInContext(setup + '\nglobalThis.api = {runId, phase, view, selectedId, visibleSpans, selected, run, cost, tokens, splits, geometry, selectSpan}', context)
const api = context.api
async function verify() {
  assert.equal(api.run.value.durationMs, 258000)
  assert.equal(api.cost.value, .74)
  assert.equal(api.tokens.value, 36900)
  assert.equal(api.splits.value.map(s => Math.round(s.duration / 258000 * 100)).join(','), '29,47,24')
  api.selectSpan(api.visibleSpans.value[1])
  assert.equal(events[0][0], 'select-span')
  assert.equal(events[0][1].spanId, 'reason')
  api.view.value = 'Cost waterfall'
  assert.ok(Math.abs(parseFloat(api.geometry(api.selected.value).marginLeft) - .12 / .74 * 100) < .0001)
  api.phase.value = 'Verification'
  await vue.nextTick()
  assert.equal(api.selected.value.id, 'verify')
  assert.equal(api.visibleSpans.value.length, 1)
  assert.equal(api.cost.value, .74, 'filter preserves totals')
  assert.ok(Math.abs(parseFloat(api.geometry(api.selected.value).marginLeft) - .60 / .74 * 100) < .0001)
  api.view.value = 'Trace waterfall'
  assert.ok(Math.abs(parseFloat(api.geometry(api.selected.value).marginLeft) - 196000 / 258000 * 100) < .0001)
  api.runId.value = fixture.runs[1].id
  await vue.nextTick()
  assert.equal(api.phase.value, 'All')
  assert.equal(api.selected.value.id, 'fetch')
  api.phase.value = 'missing'
  await vue.nextTick()
  assert.equal(api.selected.value, undefined)
  props.definition = { type: 'agent-observability', runs: [] }
  await vue.nextTick()
  assert.equal(api.run.value, undefined)
  assert.equal(api.cost.value, 0)
  props.definition = structuredClone(fixture)
  props.definition.runs[0].spans = []
  await vue.nextTick()
  assert.equal(api.visibleSpans.value.length, 0)
  assert.equal(api.selected.value, undefined)
  props.definition = structuredClone(fixture)
  props.definition.runs[0].spans.forEach(span => { span.costUsd = 0 })
  await vue.nextTick()
  api.view.value = 'Cost waterfall'
  assert.equal(api.geometry(api.visibleSpans.value[0]).width, '0%')
  assert.equal(api.geometry(api.visibleSpans.value[0]).marginLeft, '0%')
  assert.equal(events.length, 1, 'fallback does not emit operator events')
  const { AGENT_OBSERVABILITY_SCHEMA } = await import('../.vitepress/theme/margin-example-schemas.mjs')
  const fields = AGENT_OBSERVABILITY_SCHEMA.map(row => row.field)
  for (const key of Object.keys(fixture.runs[0])) assert.ok(fields.includes(`runs[].${key}`), key)
  for (const key of Object.keys(fixture.runs[0].spans[0])) assert.ok(fields.includes(`runs[].spans[].${key}`), key)
  console.log('agent-observability contract and reactivity verification: PASS')
}
verify().catch(error => { console.error(error); process.exitCode = 1 })
