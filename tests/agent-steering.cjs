const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const { computed, ref, watch } = require('vue')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/agent-steering/'
const definition = JSON.parse(read(base + 'agent-steering.json'))
const component = read(base + 'MarginAgentSteering.vue')
const doc = read(base + 'MarginAgentSteeringDoc.vue')
const instructions = read('margin/agent-instructions/agent-steering.md')
const css = read('.vitepress/theme/margin-agent-steering.css')

async function main() {
  assert.equal(definition.type, 'agent-steering')
  assert.equal(definition.run.status, 'running')
  assert.ok(definition.run.context.length >= 3)
  assert.equal(new Set(definition.suggestions.map((item) => item.id)).size, definition.suggestions.length)
  for (const item of definition.suggestions) {
    assert.ok(item.label && item.instruction.trim() && item.instruction.length <= 600)
  }
  const { AGENT_STEERING_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  assert.deepEqual(AGENT_STEERING_SCHEMA.map(({ field }) => field).sort(), Object.keys(definition).sort())
  const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  for (const text of [doc, instructions]) {
    let previous = -1
    for (const heading of headings) {
      const current = text.indexOf(heading)
      assert.ok(current > previous, `${heading} must be present in order`)
      previous = current
    }
    assert.match(text, /prefers-reduced-motion: reduce/)
    assert.match(text, /var\(--motion-duration\)/)
    assert.doesNotMatch(text, /MarginAffectUiPattern|affectui\/data/)
  }
  assert.match(doc, /MarginExampleTabs/)
  assert.match(doc, /AGENT_STEERING_SCHEMA/)
  assert.match(read(base + 'MarginAgentSteeringDemo.vue'), /marginGuidePreviewDark/)
  assert.match(read('margin/agent-steering.md'), /theme\/agent-steering\/MarginAgentSteeringDoc.vue/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-agent-steering.css'/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/agent-steering/)
  for (const token of ['surface', 'ink', 'muted', 'line', 'soft', 'motion-duration']) assert.ok(css.includes(`var(--${token}`))
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /max-width: 860px/)
  assert.match(css, /max-width: 560px/)
  assert.match(component, /aria-pressed/)
  assert.match(component, /aria-live="polite"/)
  assert.match(component, /<label[\s\S]*<textarea/)
  assert.match(component, /:disabled="!canSteer"/)
  assert.doesNotMatch(component, /window\.addEventListener|fetch\(/)

  for (const name of ['MarginAgentSteering', 'MarginAgentSteeringDemo', 'MarginAgentSteeringDoc']) {
    const { descriptor, errors } = parse(read(base + name + '.vue'))
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: name })
    const template = compileTemplate({ source: descriptor.template.content, filename: name + '.vue', id: name, compilerOptions: { bindingMetadata: script.bindings } })
    assert.deepEqual(template.errors, [], `${name} must compile`)
  }

  // Exercise the actual setup script with Vue reactivity and captured component events.
  const { descriptor } = parse(component)
  const motionStub = require('./margin-example-motion-stub.cjs')
  const source = motionStub.stripMotionSetup(descriptor.scriptSetup.content.replace(/^import .*\n/gm, ''))
  const factory = new Function('computed', 'ref', 'watch', 'defineProps', 'defineEmits', 'steeringDef', source + '\nreturn { status, mode, draft, nextAction, history, notice, canSteer, togglePause, applyGuidance, onKeydown, reset }')
  const events = []
  const props = { definition, theme: 'margin', shortcuts: true }
  const original = JSON.stringify(definition)
  const app = factory(computed, ref, watch, () => props, () => (event, payload) => events.push({ event, payload }), definition)
  app.draft.value = '   '
  app.applyGuidance()
  assert.equal(events.length, 0)
  app.draft.value = 'x'.repeat(601)
  assert.equal(app.canSteer.value, false)
  app.applyGuidance()
  assert.equal(events.length, 0)
  app.draft.value = '  Review only this worktree.  '
  app.togglePause()
  assert.equal(app.status.value, 'paused')
  assert.equal(app.draft.value, '  Review only this worktree.  ')
  app.applyGuidance()
  assert.equal(app.status.value, 'paused', 'steering cannot resume a paused run')
  assert.equal(app.nextAction.value, 'Review only this worktree.')
  assert.equal(app.draft.value, '')
  assert.equal(events[1].event, 'steer')
  assert.equal(events[1].payload.instruction, app.nextAction.value)
  app.togglePause()
  assert.equal(app.status.value, 'running')
  assert.deepEqual(events.map(({ event }) => event), ['pause', 'steer', 'resume'])
  for (const { payload } of events) {
    assert.equal(payload.runId, definition.run.id)
    assert.equal(payload.checkpoint, definition.run.checkpoint)
    assert.deepEqual(payload.context, definition.run.context)
    assert.notEqual(payload.context, definition.run.context)
  }
  assert.equal(app.history.value.length, definition.history.length + 3)
  assert.equal(JSON.stringify(definition), original, 'input definition must remain unchanged')
  app.mode.value = 'Guide'
  app.draft.value = 'Verify tests first.'
  let prevented = 0
  const key = (extra) => ({ key: 'Enter', ctrlKey: true, preventDefault() { prevented++ }, ...extra })
  app.onKeydown(key({ isComposing: true }))
  app.onKeydown(key({ repeat: true }))
  props.shortcuts = false
  app.onKeydown(key())
  assert.equal(events.length, 3)
  props.shortcuts = true
  app.mode.value = 'Observe'
  app.onKeydown(key())
  assert.equal(events.length, 3)
  app.mode.value = 'Guide'
  app.onKeydown(key())
  assert.equal(events.length, 4)
  assert.equal(prevented, 1)
  app.draft.value = 'Discard this'
  app.onKeydown(key({ key: 'Escape', ctrlKey: false }))
  assert.equal(app.draft.value, '')
  assert.equal(app.nextAction.value, 'Verify tests first.')
  app.reset()
  assert.equal(app.status.value, definition.run.status)
  assert.equal(app.nextAction.value, definition.run.nextAction)
  assert.equal(app.mode.value, 'Observe')
  assert.deepEqual(JSON.parse(JSON.stringify(app.history.value)), definition.history)
  props.definition = { ...definition, run: { ...definition.run, status: 'paused' } }
  app.reset()
  assert.equal(app.status.value, 'paused')
  console.log('agent-steering contract and interaction verification: PASS')
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
