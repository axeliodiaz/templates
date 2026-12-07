const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/plan-vs-actual/'
const definition = JSON.parse(read(base + 'plan-vs-actual.json'))
const component = read(base + 'MarginPlanVsActual.vue')
const doc = read(base + 'MarginPlanVsActualDoc.vue')
const agent = read('margin/agent-instructions/plan-vs-actual.md')
const css = read('.vitepress/theme/margin-plan-vs-actual.css')

async function main() {
  assert.equal(definition.type, 'plan-vs-actual')
  assert.deepEqual(Object.keys(definition), ['type', 'run', 'steps'])
  for (const key of ['title', 'task', 'session', 'worktree', 'state', 'summary', 'nextAction']) assert.ok(definition.run[key])
  assert.equal(new Set(definition.steps.map(step => step.id)).size, definition.steps.length)
  assert.deepEqual([...new Set(definition.steps.map(step => step.status))].sort(), ['added', 'matched', 'pending', 'skipped'])
  for (const step of definition.steps) {
    assert.ok(step.reason && step.evidence)
    assert.equal(Boolean(step.planned), step.status !== 'added')
    assert.equal(Boolean(step.actual), ['matched', 'added'].includes(step.status))
    for (const lane of [step.planned, step.actual].filter(Boolean)) {
      assert.ok(lane.title && Number.isFinite(lane.minutes) && lane.minutes >= 0)
    }
    if (step.actual) assert.match(step.actual.at, /^\d{2}:\d{2}$/)
  }
  for (const text of [doc, agent]) {
    let previous = -1
    for (const heading of ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']) {
      const next = text.indexOf(heading)
      assert.ok(next > previous, `Missing or unordered heading: ${heading}`)
      previous = next
    }
    for (const term of ['filter-change', 'stepId', 'driftOnly', 'prefers-reduced-motion: reduce', 'var(--motion-duration)']) assert.ok(text.includes(term), term)
    assert.doesNotMatch(text, /MarginAffectUiPattern/)
  }
  assert.match(read('margin/plan-vs-actual.md'), /theme\/plan-vs-actual\/MarginPlanVsActualDoc.vue/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-plan-vs-actual.css'/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/plan-vs-actual/)
  assert.match(doc, /:schema-fields="PLAN_VS_ACTUAL_SCHEMA"/)
  assert.match(read(base + 'MarginPlanVsActualDemo.vue'), /marginGuidePreviewDark/)
  for (const term of ['aria-pressed', 'aria-live="polite"', 'type="checkbox"', '<details', '<summary>', 'No plan recorded', 'No drift detected']) assert.ok(component.includes(term), term)
  for (const term of ['var(--surface', 'var(--ink', 'var(--line', 'var(--motion-duration)', 'outline: 2px solid #6389ea', 'outline-offset: 3px', 'max-width: 860px', 'max-width: 560px', 'prefers-reduced-motion: reduce', 'transition: none']) assert.ok(css.includes(term), term)
  const { PLAN_VS_ACTUAL_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  for (const { field } of PLAN_VS_ACTUAL_SCHEMA) {
    let value = definition
    for (const part of field.replaceAll('[]', '.0').split('.')) value = value[part]
    assert.notEqual(value, undefined, `Schema path ${field} must exist`)
  }

  // Compile the real setup function, then exercise Vue's reactive state and event payloads.
  const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
  const vue = require('vue')
  const motionStub = require('./margin-example-motion-stub.cjs')
  const { transformSync } = require('esbuild')
  const { descriptor, errors } = parse(component)
  assert.deepEqual(errors, [])
  const compiled = compileScript(descriptor, { id: 'pva-contract' })
  const template = compileTemplate({ source: descriptor.template.content, filename: 'MarginPlanVsActual.vue', id: 'pva-contract', compilerOptions: { bindingMetadata: compiled.bindings } })
  assert.deepEqual(template.errors, [])
  const sandbox = {
    module: { exports: {} }, exports: {}, ...motionStub,
    require: (name) => {
      if (name === './plan-vs-actual.json') return definition
      if (String(name).includes('margin-example-motion')) return motionStub
      return require(name)
    },
  }
  vm.runInNewContext(transformSync(compiled.content, { format: 'cjs', loader: 'js' }).code, sandbox)
  const props = vue.reactive({ definition: structuredClone(definition), theme: 'margin' })
  const events = []
  const scope = vue.effectScope()
  const state = scope.run(() => sandbox.module.exports.default.setup(props, { expose() {}, emit: (...event) => events.push(JSON.parse(JSON.stringify(event))) }))
  assert.equal(state.selected.value.id, 'context')
  assert.equal(state.plannedMinutes.value, 23)
  assert.equal(state.actualMinutes.value, 22)
  assert.equal(state.driftCount.value, 4)
  state.changeFilter({ target: { checked: true } })
  await vue.nextTick()
  assert.deepEqual(Array.from(state.visibleSteps.value, step => step.id), ['ios', 'suite', 'focused', 'push'])
  assert.equal(state.selected.value.id, 'ios')
  state.selectStep(props.definition.steps[5])
  assert.equal(state.selected.value.id, 'push')
  assert.deepEqual(events.at(-1), ['select', { stepId: 'push', status: 'pending' }])
  state.timelineOpen.value = true
  state.reset()
  await vue.nextTick()
  assert.equal(state.selected.value.id, 'context')
  assert.equal(state.timelineOpen.value, false)
  assert.deepEqual(events.at(-1), ['filter-change', { driftOnly: false }])
  props.definition = { ...definition, steps: [definition.steps[0]] }
  state.changeFilter({ target: { checked: true } })
  await vue.nextTick()
  assert.equal(state.visibleSteps.value.length, 0)
  assert.equal(state.selected.value, null)
  props.definition = { ...definition, steps: [] }
  await vue.nextTick()
  state.reset()
  assert.equal(state.plannedMinutes.value, 0)
  assert.equal(state.actualMinutes.value, 0)
  assert.equal(state.selected.value, null)
  scope.stop()
  console.log('plan-vs-actual contract and reactive interaction verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
