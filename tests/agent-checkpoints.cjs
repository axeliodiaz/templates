const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const vue = require('vue')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/agent-checkpoints/'
const source = read(`${base}MarginAgentCheckpoints.vue`)
const doc = read(`${base}MarginAgentCheckpointsDoc.vue`)
const demo = read(`${base}MarginAgentCheckpointsDemo.vue`)
const agent = read('margin/agent-instructions/agent-checkpoints.md')
const css = read('.vitepress/theme/margin-agent-checkpoints.css')
const definition = JSON.parse(read(`${base}agent-checkpoints.json`))

async function main() {
  assert.equal(definition.type, 'agent-checkpoints')
  assert.deepEqual(Object.keys(definition.run).sort(), ['agent', 'id', 'task', 'title', 'worktree'])
  const states = ['resume-safe', 'needs-verification', 'handoff-required']
  assert.deepEqual(definition.checkpoints.map((c) => c.state), states)
  assert.equal(new Set(definition.checkpoints.map((c) => c.id)).size, definition.checkpoints.length)
  for (const item of definition.checkpoints) {
    for (const key of ['id', 'title', 'summary', 'savedAt', 'timeLabel', 'owner', 'ref', 'nextStep', 'gate']) assert.ok(item[key], key)
    assert.ok(Number.isFinite(Date.parse(item.savedAt)))
    assert.ok(item.context.length && item.context.every((value) => typeof value === 'string'))
  }
  const sections = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  let docIndex = -1
  let agentIndex = -1
  for (const heading of sections) {
    const nextDoc = doc.indexOf(`>${heading}</h2>`)
    const nextAgent = agent.indexOf(`## ${heading}`)
    assert.ok(nextDoc > docIndex, heading)
    assert.ok(nextAgent > agentIndex, heading)
    docIndex = nextDoc
    agentIndex = nextAgent
  }
  assert.match(doc, /IntelligentUiNotesBlock/)
  assert.match(agent, /### Intelligent UI composition/)
  assert.match(read('margin/agent-checkpoints.md'), /theme\/agent-checkpoints\/MarginAgentCheckpointsDoc.vue/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/agent-checkpoints/)
  assert.match(demo, /MarginExampleTabs/)
  assert.match(demo, /AGENT_CHECKPOINTS_SCHEMA/)
  assert.match(doc, /MarginAgentCheckpointsDemo/)
  for (const text of [source, demo, doc, agent]) assert.doesNotMatch(text, /MarginAffectUiPattern/)
  assert.match(source, /:aria-pressed=/)
  assert.match(source, /aria-live="polite"/)
  assert.match(source, /:disabled="actionTaken/)
  assert.match(source, /No checkpoints saved/)
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  assert.match(css, /var\(--motion-duration\)/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /var\(--surface/)
  assert.match(css, /max-width: 860px/)
  assert.match(read('.vitepress/theme/index.ts'), /import '.\/margin-agent-checkpoints.css'/)
  const { AGENT_CHECKPOINTS_SCHEMA: schema } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')).href)
  for (const { field } of schema) {
    let value = definition
    for (const part of field.replaceAll('[]', '.0').split('.')) value = value[part]
    assert.notEqual(value, undefined, field)
  }
  // Compile every bespoke SFC, including template expressions.
  for (const name of ['MarginAgentCheckpoints', 'MarginAgentCheckpointsDemo', 'MarginAgentCheckpointsDoc']) {
    const { descriptor, errors } = parse(read(`${base}${name}.vue`))
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: name })
    const template = compileTemplate({ source: descriptor.template.content, filename: `${name}.vue`, id: name, compilerOptions: { bindingMetadata: script.bindings } })
    assert.deepEqual(template.errors, [], name)
  }
  // Exercise the real Vue setup with native refs/computed/watch, without a DOM shim.
  const { descriptor } = parse(source)
  const motionStub = require('./margin-example-motion-stub.cjs')
  let script = motionStub.stripMotionSetup(compileScript(descriptor, { id: 'checkpoints' }).content)
  script = script.replace(/import \{([^}]+)\} from '\.\.\/margin-example-motion\.mjs'\n/, '')
    .replace(/import \{([^}]+)\} from 'vue'/, 'const {$1} = vue')
    .replace("import defaultDefinition from './agent-checkpoints.json'", 'const defaultDefinition = fixture')
    .replace('export default', 'module.exports =')
  const module = { exports: {} }
  vm.runInNewContext(script, { module, vue, ...motionStub, fixture: definition })
  const props = vue.reactive({ definition: JSON.parse(JSON.stringify(definition)) })
  const events = []
  const scope = vue.effectScope()
  const state = scope.run(() => module.exports.setup(props, { expose() {}, emit: (...event) => events.push(event) }))
  const original = JSON.stringify(props.definition)
  for (let index = 0; index < states.length; index++) {
    state.reset()
    state.selectedId.value = definition.checkpoints[index].id
    const action = ['resume', 'retry', 'handoff'][index]
    const before = events.length
    for (const other of ['resume', 'retry', 'handoff'].filter((a) => a !== action)) state.act(other)
    assert.equal(events.length, before, 'invalid actions must not emit')
    state.act(action)
    assert.equal(events.length, before + 1)
    assert.equal(events.at(-1)[0], action)
    const payload = events.at(-1)[1]
    assert.equal(payload.runId, definition.run.id)
    assert.equal(payload.checkpointId, definition.checkpoints[index].id)
    assert.equal(payload.checkpoint.state, states[index], 'event contains pre-transition snapshot')
    assert.equal(state.selected.value.state, action === 'handoff' ? 'handed-over' : 'running')
    state.act(action)
    state.selectedId.value = definition.checkpoints[(index + 1) % 3].id
    state.act(['resume', 'retry', 'handoff'][(index + 1) % 3])
    assert.equal(events.length, before + 1, 'duplicate and cross-checkpoint requests blocked')
    payload.checkpoint.context.push('consumer modification')
    assert.equal(JSON.stringify(props.definition), original, 'prop fixture stays immutable')
    assert.ok(!state.checkpoints.value[index].context.includes('consumer modification'), 'event is detached')
  }
  const beforeReset = events.length
  state.reset()
  assert.equal(events.length, beforeReset, 'reset emits nothing')
  assert.equal(state.safeCount.value, 1)
  assert.equal(state.actionTaken.value, false)
  props.definition = { ...definition, checkpoints: [] }
  await vue.nextTick()
  assert.equal(state.selected.value, undefined)
  state.act('resume')
  assert.equal(events.length, beforeReset)
  scope.stop()
  console.log('agent-checkpoints contract and recovery interactions: PASS')
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
