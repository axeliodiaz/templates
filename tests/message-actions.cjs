const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const Vue = require('vue')
const root = path.resolve(__dirname, '..')
const read = p => fs.readFileSync(path.join(root, p), 'utf8')
const dir = '.vitepress/theme/message-actions/'
const definition = JSON.parse(read(`${dir}message-actions.json`))
const component = read(`${dir}MarginMessageActions.vue`)
const doc = read(`${dir}MarginMessageActionsDoc.vue`)
const agent = read('margin/agent-instructions/message-actions.md')
const css = read('.vitepress/theme/margin-message-actions.css')
const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
for (const source of [doc, agent]) {
  let previous = -1
  for (const heading of headings) {
    const next = source.indexOf(heading)
    assert.ok(next > previous, `Missing/out-of-order heading: ${heading}`)
    previous = next
  }
}
assert.match(read('margin/message-actions.md'), /theme\/message-actions\/MarginMessageActionsDoc.vue/)
assert.match(read('margin/message-actions.md'), /https:\/\/templates.axeldiaz.com\/margin\/message-actions/)
assert.match(read('.vitepress/config.mts'), /\/margin\/message-actions/)
assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-message-actions.css'/)
assert.match(doc, /MarginExampleTabs/)
assert.match(doc, /MESSAGE_ACTIONS_SCHEMA/)
assert.match(read(`${dir}MarginMessageActionsDemo.vue`), /@insert=.*followUp = text/)
assert.doesNotMatch(component + doc + agent, /MarginAffectUiPattern/)
for (const pattern of [/aria-expanded/, /aria-controls/, /aria-pressed/, /aria-busy/, /role="status"/, /aria-live="polite"/, /tabindex="0"/, /:disabled=/]) assert.match(component, pattern)
assert.doesNotMatch(component, /v-html|addEventListener/)
for (const pattern of [/var\(--motion-duration\)/, /prefers-reduced-motion: reduce/, /outline: 2px solid #6389ea/, /outline-offset: 3px/, /max-width: 560px/, /var\(--surface\)/, /var\(--ink/]) assert.match(css, pattern)

// Compile every new SFC, including template expressions and bindings.
for (const name of ['MarginMessageActions', 'MarginMessageActionsDemo', 'MarginMessageActionsDoc']) {
  const { descriptor, errors } = parse(read(`${dir}${name}.vue`))
  assert.deepEqual(errors, [])
  const script = compileScript(descriptor, { id: name })
  const template = compileTemplate({ source: descriptor.template.content, filename: `${name}.vue`, id: name, compilerOptions: { bindingMetadata: script.bindings } })
  assert.deepEqual(template.errors, [])
}

async function main() {
  const { MESSAGE_ACTIONS_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  assert.equal(definition.type, 'message-actions')
  assert.equal(definition.slug, 'message-actions')
  assert.deepEqual(Object.keys(definition.message).sort(), ['id', 'author', 'model', 'time', 'status', 'body', 'code', 'followUp'].sort())
  assert.ok(Number.isInteger(definition.message.code.previewLines) && definition.message.code.previewLines > 0)
  for (const { field } of MESSAGE_ACTIONS_SCHEMA) {
    let value = definition
    for (const key of field.split('.')) value = value?.[key]
    assert.notEqual(value, undefined, `Fixture missing schema field ${field}`)
  }
  for (const key of Object.keys(definition)) assert.ok(MESSAGE_ACTIONS_SCHEMA.some(row => row.field === key || row.field.startsWith(`${key}.`)), `Undocumented field ${key}`)

  // Exercise the actual compiled setup functions with Vue reactivity and a clipboard stub.
  const { descriptor } = parse(component)
  let source = compileScript(descriptor, { id: 'message-actions' }).content
  const motionStub = require('./margin-example-motion-stub.cjs')
  source = motionStub.stripMotionSetup(source)
    .replace(/^import .* from 'vue'\n/m, '')
    .replace(/^import messageActionsDef from '\.\/message-actions.json'\n/m, '')
    .replace('export default', 'module.exports =')
  const writes = [], events = []
  let rejectCopy = false
  const context = { ...Vue, ...motionStub, useId: () => 'test-message', messageActionsDef: definition, module: { exports: {} }, navigator: { clipboard: { async writeText(text) { if (rejectCopy) throw Error('denied'); writes.push(text) } } } }
  vm.runInNewContext(source, context)
  const props = Vue.reactive({ definition })
  const state = context.module.exports.setup(props, { expose() {}, emit: (name, payload) => events.push({ name, payload }) })
  assert.equal(state.visibleCode.value, definition.message.code.text.split('\n').slice(0, 5).join('\n'))
  state.expanded.value = true
  assert.equal(state.visibleCode.value, definition.message.code.text)
  state.expanded.value = false
  await state.copy('code')
  assert.equal(writes[0], definition.message.code.text)
  assert.equal(events[0].payload.target, 'code')
  await state.copy('message')
  assert.equal(writes[1], `${definition.message.body}\n\n\`\`\`typescript\n${definition.message.code.text}\n\`\`\``)
  assert.equal(events[1].payload.messageId, definition.message.id)
  state.rate('helpful'); assert.equal(state.feedback.value, 'helpful')
  state.rate('unhelpful'); assert.equal(state.feedback.value, 'unhelpful')
  state.rate('unhelpful'); assert.equal(state.feedback.value, null)
  state.insert()
  assert.equal(events.at(-1).payload.text, definition.message.followUp)
  const count = events.length
  rejectCopy = true
  await state.copy('code')
  assert.equal(events.length, count)
  assert.match(state.notice.value, /Copy unavailable/)
  assert.equal(state.copied.value, null)
  props.definition = { ...definition, message: { ...definition.message, status: 'streaming' } }
  await Vue.nextTick()
  assert.equal(state.feedback.value, null)
  assert.equal(state.expanded.value, false)
  state.insert(); state.rate('helpful'); await state.copy('message')
  assert.equal(events.length, count, 'Streaming messages must not emit actions')
  console.log('message-actions contract and behavior verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
