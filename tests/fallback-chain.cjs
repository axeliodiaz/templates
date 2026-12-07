const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const { transformSync } = require('esbuild')
const { reactive, nextTick, effectScope, createSSRApp } = require('vue')
const { renderToString } = require('vue/server-renderer')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const dir = '.vitepress/theme/fallback-chain/'
const fixture = JSON.parse(read(dir + 'fallback-chain.json'))
const componentPath = path.join(root, dir, 'MarginFallbackChain.vue')
const component = read(dir + 'MarginFallbackChain.vue')
const doc = read(dir + 'MarginFallbackChainDoc.vue')
const agent = read('margin/agent-instructions/fallback-chain.md')
const css = read('.vitepress/theme/margin-fallback-chain.css')
const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
for (const [name, source, pattern] of [
  ['doc', doc, /<h2[^>]*>(.*?)<\/h2>/g],
  ['agent', agent, /^## (.+)$/gm],
]) assert.deepEqual([...source.matchAll(pattern)].map(match => match[1]), headings, name)
assert.match(read('margin/fallback-chain.md'), /theme\/fallback-chain\/MarginFallbackChainDoc.vue/)
assert.match(read('.vitepress/config.mts'), /\/margin\/fallback-chain/)
assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-fallback-chain.css'/)
assert.match(doc, /MarginExampleTabs/)
assert.match(doc, /MarginFallbackChainDemo/)
assert.match(read(dir + 'MarginFallbackChainDemo.vue'), /marginGuidePreviewDark/)
assert.doesNotMatch(component + doc + agent, /MarginAffectUiPattern/)
for (const source of [css, doc, agent]) {
  assert.ok(source.includes('var(--motion-duration)'))
  assert.ok(source.includes('prefers-reduced-motion: reduce'))
}
assert.match(css, /outline: 2px solid #6389ea/)
assert.match(css, /outline-offset: 3px/)
assert.match(css, /var\(--surface/)
assert.match(css, /var\(--ink/)
assert.match(css, /max-width: 860px/)
assert.match(css, /max-width: 560px/)
assert.match(css, /transition: none/)
assert.match(component, /<label>[\s\S]*Failure scenario[\s\S]*<select/)
assert.match(component, /:aria-pressed="selectedIndex === index"/)
assert.match(component, /role="status" aria-live="polite" aria-atomic="true"/)
assert.match(component, /<ol[^>]*aria-label="Ordered fallback paths"/)
assert.equal(fixture.type, 'fallback-chain')
assert.deepEqual(fixture.stages.map(stage => stage.id), ['primary', 'secondary', 'final-safe'])
assert.equal(new Set(fixture.scenarios.map(item => item.id)).size, fixture.scenarios.length)
assert.ok(fixture.scenarios.some(item => item.id === fixture.run.defaultScenario))
for (const stage of fixture.stages) {
  for (const key of ['id', 'label', 'target', 'purpose', 'limitation', 'budget']) assert.ok(stage[key].length)
  assert.ok(stage.capabilities.length)
}
for (const scenario of fixture.scenarios) {
  assert.equal(scenario.outcomes.length, 3)
  assert.equal(scenario.reasons.length, 3)
  let terminal = false
  scenario.outcomes.forEach((status, index) => {
    assert.ok([['success', 'failed'], ['success', 'failed', 'blocked', 'skipped'], ['stopped', 'skipped']][index].includes(status))
    if (terminal) assert.equal(status, 'skipped')
    else assert.notEqual(status, 'skipped')
    terminal ||= ['success', 'stopped'].includes(status)
    assert.ok(scenario.reasons[index].length)
  })
  assert.ok(terminal)
}
// Compile every new SFC, then execute the actual component setup for state/event tests.
for (const name of ['MarginFallbackChain', 'MarginFallbackChainDemo', 'MarginFallbackChainDoc']) {
  const { descriptor, errors } = parse(read(dir + name + '.vue'))
  assert.deepEqual(errors, [])
  const script = compileScript(descriptor, { id: name })
  const template = compileTemplate({ source: descriptor.template.content, filename: name + '.vue', id: name, compilerOptions: { bindingMetadata: script.bindings } })
  assert.deepEqual(template.errors, [])
}
const { descriptor } = parse(component)
const compiled = compileScript(descriptor, { id: 'fallback-chain-test' })
const loaded = new Module(componentPath, module)
loaded.filename = componentPath
loaded.paths = Module._nodeModulePaths(path.dirname(componentPath))
loaded._compile(transformSync(compiled.content, { format: 'cjs', loader: 'js' }).code, componentPath)
const Component = loaded.exports.default
assert.deepEqual(Component.emits, ['change', 'review'])
assert.equal(Component.props.theme.default, 'margin')
assert.deepEqual(Component.props.definition.default(), fixture)

async function main() {
  const { FALLBACK_CHAIN_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  assert.deepEqual(FALLBACK_CHAIN_SCHEMA.map(row => row.field), Object.keys(fixture))
  for (const row of FALLBACK_CHAIN_SCHEMA) assert.ok(row.role.length)
  const renderedModule = new Module(componentPath, module)
  renderedModule.filename = componentPath
  renderedModule.paths = loaded.paths
  const renderScript = compileScript(descriptor, { id: 'fallback-chain-render', inlineTemplate: true })
  renderedModule._compile(transformSync(renderScript.content, { format: 'cjs', loader: 'js' }).code, componentPath)
  const html = await renderToString(createSSRApp(renderedModule.exports.default))
  for (const text of ['Start simulation', 'Ready to simulate', 'Claude Sonnet 5.5', 'Gemini 2.5 Flash', 'Human review required']) assert.ok(html.includes(text))
  assert.equal((html.match(/class="mg-fc__stage"/g) || []).length, 3)
  assert.ok(!html.includes('Request human review</button>'), 'review action stays hidden before stop')
  const scope = effectScope()
  const events = []
  const props = reactive({ definition: structuredClone(fixture), theme: 'margin' })
  const state = scope.run(() => Component.setup(props, { expose() {}, emit: (name, data) => events.push({ name, data }) }))
  for (const scenario of fixture.scenarios) {
    state.scenarioId.value = scenario.id
    state.reset()
    assert.equal(state.cursor.value, -1)
    assert.equal(state.stageStatus(0), 'next')
    assert.deepEqual(events.at(-1).data, { runId: fixture.run.id, scenarioId: scenario.id, stageId: null, status: 'ready' })
    state.requestReview()
    assert.equal(events.at(-1).name, 'change', 'review is gated before hard stop')
    for (let index = 0; index < 3 && !state.finished.value; index++) {
      state.advance()
      assert.equal(state.stageStatus(index), scenario.outcomes[index])
      assert.equal(state.notice.value, scenario.reasons[index])
      assert.equal(state.selectedIndex.value, index)
      assert.deepEqual(events.at(-1), { name: 'change', data: { runId: fixture.run.id, scenarioId: scenario.id, stageId: fixture.stages[index].id, status: scenario.outcomes[index] } })
    }
    const cursor = state.cursor.value
    assert.equal(state.finished.value, true)
    const count = events.length
    state.advance()
    assert.equal(events.length, count, 'terminal run cannot advance')
    state.selectedIndex.value = 0
    assert.equal(state.cursor.value, cursor, 'inspection preserves execution')
    assert.equal(state.selectedStage.value.id, 'primary')
    if (state.hardStop.value) {
      state.requestReview()
      assert.equal(events.at(-1).name, 'review')
      assert.equal(events.at(-1).data.status, 'stopped')
      state.requestReview()
      assert.equal(events.length, count + 1, 'review emits once')
    } else {
      state.requestReview()
      assert.equal(events.length, count)
      for (let i = cursor + 1; i < 3; i++) assert.equal(state.stageStatus(i), 'skipped')
    }
  }
  props.definition = { ...structuredClone(fixture), run: { ...fixture.run, defaultScenario: 'healthy' } }
  await nextTick()
  assert.equal(state.scenarioId.value, 'healthy')
  assert.equal(state.cursor.value, -1)
  assert.equal(state.reviewRequested.value, false)
  state.advance()
  props.definition.run.task = 'Replacement synthetic task'
  await nextTick()
  assert.equal(state.cursor.value, -1, 'nested definition updates reset state')
  scope.stop()
  console.log('fallback-chain contract and interaction verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
