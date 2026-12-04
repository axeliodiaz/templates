const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const dir = '.vitepress/theme/thinking-state/'
const source = read(dir + 'MarginThinkingState.vue')
const doc = read(dir + 'MarginThinkingStateDoc.vue')
const agent = read('margin/agent-instructions/thinking-state.md')
const fixture = JSON.parse(read(dir + 'thinking-state.json'))
const css = read('.vitepress/theme/margin-thinking-state.css')

async function main() {
  assert.equal(fixture.type, 'thinking-state')
  assert.match(read('margin/thinking-state.md'), /theme\/thinking-state\/MarginThinkingStateDoc.vue/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/thinking-state/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-thinking-state.css'/)
  assert.doesNotMatch(source + doc + agent, /MarginAffectUiPattern/)
  assert.match(read(dir + 'MarginThinkingStateDemo.vue'), /marginGuidePreviewDark/)
  assert.match(doc, /MarginExampleTabs/)
  assert.match(doc, /THINKING_STATE_SCHEMA/)
  const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  for (const text of [doc, agent]) {
    let previous = -1
    for (const heading of headings) {
      const index = text.indexOf(heading)
      assert.ok(index > previous, `Missing or unordered section: ${heading}`)
      previous = index
    }
  }
  for (const token of ['surface', 'ink', 'muted', 'line', 'soft', 'bg', 'accent']) assert.ok(css.includes(`var(--${token},`))
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  assert.match(css, /var\(--motion-duration\)/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /max-width: 860px/)
  assert.match(css, /max-width: 560px/)
  require('postcss').parse(css).walkRules(rule => {
    for (const selector of rule.selectors) assert.ok(selector.startsWith("html[data-tpl='margin'] .mg-ts"), 'CSS must be scoped')
  })
  assert.match(source, /aria-current=/)
  assert.match(source, /:aria-pressed=/)
  assert.match(source, /<progress[^>]+aria-label=/)
  assert.match(source, /role="status" aria-live="polite" aria-atomic="true"/)
  assert.match(source, /<summary>/)
  assert.doesNotMatch(source, /setInterval|addEventListener|fetch\(/)

  const { THINKING_STATE_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  for (const { field } of THINKING_STATE_SCHEMA) {
    let values = [fixture]
    for (const segment of field.split('.')) {
      const array = segment.endsWith('[]')
      const key = segment.replace('[]', '')
      values = values.flatMap(value => {
        assert.ok(Object.hasOwn(value, key), `Schema field missing: ${field}`)
        return array ? value[key] : [value[key]]
      })
    }
  }
  assert.ok(fixture.run.initialStep >= 0 && fixture.run.initialStep < fixture.run.steps.length - 1)
  assert.equal(new Set(fixture.run.steps.map(s => s.id)).size, fixture.run.steps.length)
  for (const step of fixture.run.steps) {
    for (const field of ['id', 'title', 'elapsed', 'summary']) assert.equal(typeof step[field], 'string')
    for (const field of ['progress', 'confidence']) assert.ok(step[field] >= 0 && step[field] <= 100)
    assert.ok(['Low', 'Review required'].includes(step.risk))
    assert.equal(new Set(step.hypotheses.map(h => h.id)).size, step.hypotheses.length)
    for (const hypothesis of step.hypotheses) {
      assert.ok(['Checking', 'Supported', 'Ruled out', 'Needs review'].includes(hypothesis.status))
      assert.ok(hypothesis.title && hypothesis.evidence)
    }
  }
  assert.equal(fixture.run.steps.at(-1).progress, 100)
  // Compile the real SFC and exercise its reactive session API.
  const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
  const filename = path.join(root, dir, 'MarginThinkingState.vue')
  const { descriptor, errors } = parse(source, { filename })
  assert.deepEqual(errors, [])
  const script = compileScript(descriptor, { id: 'thinking-state-test' })
  assert.deepEqual(compileTemplate({ source: descriptor.template.content, filename, id: 'thinking-state-test', compilerOptions: { bindingMetadata: script.bindings } }).errors, [])
  const compiled = require('esbuild').transformSync(script.content, { format: 'cjs' }).code
  const Module = require('node:module')
  const mod = new Module(filename, module)
  mod.filename = filename
  mod.paths = module.paths
  mod._compile(compiled, filename)
  const { reactive, effectScope, nextTick } = require('vue')
  const props = reactive({ definition: structuredClone(fixture) })
  const events = []
  const scope = effectScope()
  const session = scope.run(() => mod.exports.default.setup(props, { expose() {}, emit: (name, payload) => events.push({ name, ...payload }) }))
  assert.equal(session.current.value.id, 'cross-check')
  assert.equal(events.length, 0)
  session.togglePause()
  assert.equal(session.state.value, 'Paused')
  session.advance()
  assert.equal(session.current.value.id, 'cross-check', 'Paused sessions must not advance')
  session.togglePause()
  session.advance()
  assert.equal(session.current.value.id, 'risk')
  assert.equal(session.current.value.risk, 'Review required')
  session.advance()
  await nextTick()
  assert.equal(session.state.value, 'Complete')
  assert.deepEqual(events.at(-1), { name: 'change', action: 'advance', runId: fixture.run.id, stepId: 'recap', state: 'Complete', progress: 100 })
  const completeEvents = events.length
  session.advance()
  session.togglePause()
  assert.equal(events.length, completeEvents, 'Terminal actions must be ignored')
  session.view.value = 'Composing'
  session.reset()
  assert.equal(session.view.value, 'Investigating')
  assert.equal(session.state.value, 'Investigating')
  assert.equal(session.current.value.id, 'cross-check')
  assert.deepEqual(events.map(e => e.action), ['pause', 'resume', 'advance', 'advance', 'reset'])
  const beforeReplacement = events.length
  props.definition = { ...structuredClone(fixture), run: { ...structuredClone(fixture.run), initialStep: 999 } }
  await nextTick()
  assert.equal(session.state.value, 'Complete', 'Initial index must clamp to the last step')
  props.definition.run.initialStep = -5
  await nextTick()
  assert.equal(session.current.value.id, 'context', 'Negative initial index must clamp to zero')
  props.definition.run.steps = []
  await nextTick()
  assert.equal(session.state.value, 'Empty')
  session.advance()
  session.togglePause()
  assert.equal(events.length, beforeReplacement, 'Prop updates and empty-session actions must not emit')
  session.reset()
  assert.equal(events.at(-1).stepId, null)
  assert.equal(events.at(-1).progress, 0)
  scope.stop()
  console.log('thinking-state contract and behavior verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
