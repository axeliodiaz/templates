const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const { reactive, nextTick, effectScope } = require('vue')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const folder = '.vitepress/theme/approval-gates/'
const definition = JSON.parse(read(`${folder}approval-gates.json`))
const component = read(`${folder}MarginApprovalGates.vue`)
const doc = read(`${folder}MarginApprovalGatesDoc.vue`)
const agent = read('margin/agent-instructions/approval-gates.md')
const css = read('.vitepress/theme/margin-approval-gates.css')
const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']

async function main() {
  assert.equal(definition.type, 'approval-gates')
  assert.equal(new Set(definition.requests.map((r) => r.id)).size, definition.requests.length)
  for (const request of definition.requests) {
    for (const field of ['id', 'revision', 'title', 'source', 'requestedBy', 'requestedAt', 'risk', 'target', 'action', 'consequence', 'summary', 'status']) {
      assert.equal(typeof request[field], 'string', `${request.id}.${field}`)
      assert.ok(request[field].length)
    }
    assert.ok(['pending', 'approved', 'rejected', 'changes-requested'].includes(request.status))
    assert.equal(typeof request.note, 'string')
    assert.ok(Array.isArray(request.evidence) && request.evidence.every((value) => typeof value === 'string'))
    assert.ok(Array.isArray(request.checks))
    for (const check of request.checks) {
      assert.equal(typeof check.label, 'string')
      assert.equal(typeof check.passed, 'boolean')
    }
    if (['rejected', 'changes-requested'].includes(request.status)) assert.ok(request.note.trim())
  }
  assert.ok(definition.requests.some((r) => r.status === 'pending' && r.checks.every((c) => c.passed)))
  assert.ok(definition.requests.some((r) => r.checks.some((c) => !c.passed)))
  for (const text of [doc, agent]) {
    let previous = -1
    for (const heading of headings) {
      const index = text.indexOf(heading)
      assert.ok(index > previous, `Missing or unordered section: ${heading}`)
      previous = index
    }
    for (const term of ['var(--motion-duration)', 'prefers-reduced-motion: reduce', 'revision', 'decision', 'checks']) assert.ok(text.includes(term), term)
  }
  assert.match(read('margin/approval-gates.md'), /theme\/approval-gates\/MarginApprovalGatesDoc.vue/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/approval-gates/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-approval-gates.css'/)
  assert.doesNotMatch(component + doc + agent, /MarginAffectUiPattern/)
  assert.match(doc, /MarginExampleTabs/)
  assert.match(doc, /MarginApprovalGatesDemo/)
  for (const token of ['var(--ink', 'var(--surface', 'var(--line', 'var(--motion-duration)', 'outline: 2px solid #6389ea', 'outline-offset: 3px', 'prefers-reduced-motion: reduce', 'max-width: 860px', 'max-width: 560px']) assert.ok(css.includes(token), token)
  for (const token of ['aria-pressed', 'aria-live="polite"', 'aria-atomic="true"', '@keydown.esc', '<label', '<summary', ':disabled="!canApprove"', ':disabled="!canReturn"']) assert.ok(component.includes(token), token)
  const schema = await import(path.join(root, '.vitepress/theme/margin-example-schemas.mjs'))
  assert.deepEqual(schema.APPROVAL_GATES_SCHEMA.map((r) => r.field), ['type', 'meta', 'requests', 'requests[].checks', 'requests[].status', 'requests[].note'])
  for (const field of Object.keys(definition.requests[0])) assert.ok(schema.APPROVAL_GATES_SCHEMA.map((r) => r.role).join(' ').includes(field), `Schema omits ${field}`)

  for (const name of ['MarginApprovalGates', 'MarginApprovalGatesDemo', 'MarginApprovalGatesDoc']) {
    const filename = `${folder}${name}.vue`
    const { descriptor, errors } = parse(read(filename), { filename })
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: name })
    const template = compileTemplate({ source: descriptor.template.content, filename, id: name, compilerOptions: { bindingMetadata: script.bindings } })
    assert.deepEqual(template.errors, [])
  }

  // Exercise the actual SFC setup so action guards, emitted revisions, and resets cannot drift.
  const { descriptor } = parse(component)
  const compiled = compileScript(descriptor, { id: 'approval-gates-test' }).content
    .replace(/import \{([^}]+)\} from 'vue'/, 'const {$1} = require("vue")')
    .replace("import approvalGatesDef from './approval-gates.json'", 'const approvalGatesDef = require("fixture")')
    .replace('export default', 'module.exports =')
  const moduleObject = { exports: {} }
  new Function('require', 'module', compiled)((id) => id === 'fixture' ? definition : require(id), moduleObject)
  const props = reactive({ definition: structuredClone(definition), theme: 'margin' })
  const events = []
  const scope = effectScope()
  const state = scope.run(() => moduleObject.exports.setup(props, { expose() {}, emit: (...args) => events.push(args) }))
  const flush = () => nextTick()
  const first = definition.requests[0]
  assert.equal(state.pendingCount.value, 3)
  state.decide('approved')
  state.decide('rejected')
  state.note.value = '   '
  state.decide('changes-requested')
  assert.equal(events.length, 0)
  state.acknowledged.value = true
  state.note.value = '  Scope verified.  '
  state.decide('approved')
  await flush()
  assert.deepEqual(events[0], ['decision', { id: first.id, revision: first.revision, decision: 'approved', note: 'Scope verified.' }])
  assert.equal(state.pendingCount.value, 2)
  state.decide('rejected')
  assert.equal(events.length, 1, 'Decided requests cannot be decided twice')
  assert.equal(props.definition.requests[0].status, 'pending', 'Do not mutate input')
  state.selectedId.value = 'gate-review'
  await flush()
  assert.equal(state.acknowledged.value, false)
  assert.equal(state.note.value, '')
  state.acknowledged.value = true
  state.decide('approved')
  assert.equal(events.length, 1, 'Blocked check prevents approval even after confirmation')
  state.note.value = 'Verify finding four.'
  state.decide('changes-requested')
  await flush()
  assert.equal(events[1][1].decision, 'changes-requested')
  state.selectedId.value = 'gate-task'
  await flush()
  state.note.value = 'The pull request is still open.'
  state.decide('rejected')
  await flush()
  assert.equal(events[2][1].decision, 'rejected')
  assert.equal(state.pendingCount.value, 0)
  state.filter.value = 'Pending'
  await flush()
  assert.equal(state.visibleRequests.value.length, 0)
  assert.equal(state.selected.value, undefined)
  state.filter.value = 'Decided'
  await flush()
  assert.equal(state.visibleRequests.value.length, 4)
  props.definition = structuredClone(definition)
  await flush()
  assert.equal(state.pendingCount.value, 3)
  assert.equal(state.filter.value, 'All')
  props.definition = { ...definition, requests: [] }
  await flush()
  assert.equal(state.selected.value, undefined)
  state.decide('approved')
  assert.equal(events.length, 3)
  scope.stop()
  console.log('approval-gates contract and decision behavior verification: PASS')
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
