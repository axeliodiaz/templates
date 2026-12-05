const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript } = require('@vue/compiler-sfc')
const { buildSync } = require('esbuild')
const { createRenderer, nextTick } = require('vue')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const dir = '.vitepress/theme/flow-builder/'
const definition = JSON.parse(read(dir + 'flow-builder.json'))
const source = read(dir + 'MarginFlowBuilder.vue')
const doc = read(dir + 'MarginFlowBuilderDoc.vue')
const agent = read('margin/agent-instructions/flow-builder.md')
const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
for (const text of [doc, agent]) {
  let previous = -1
  for (const heading of headings) {
    const index = text.indexOf(heading)
    assert.ok(index > previous, `Missing or unordered section: ${heading}`)
    previous = index
  }
  assert.match(text, /var\(--motion-duration\)/)
  assert.match(text, /prefers-reduced-motion: reduce/)
}
assert.match(read('margin/flow-builder.md'), /theme\/flow-builder\/MarginFlowBuilderDoc.vue/)
assert.match(read('.vitepress/config.mts'), /\/margin\/flow-builder/)
assert.match(read('.vitepress/theme/index.ts'), /import '.\/margin-flow-builder.css'/)
assert.match(doc, /MarginExampleTabs/)
assert.match(doc, /FLOW_BUILDER_SCHEMA/)
assert.match(read(dir + 'MarginFlowBuilderDemo.vue'), /<MarginFlowBuilder/)
assert.doesNotMatch(source + doc + agent, /MarginAffectUiPattern/)
const css = read('.vitepress/theme/margin-flow-builder.css')
for (const value of ['--surface', '--ink', '--line', 'var(--motion-duration)', 'outline: 2px solid #6389ea', 'outline-offset: 3px', 'prefers-reduced-motion: reduce', 'max-width: 860px', 'max-width: 560px']) assert.ok(css.includes(value), value)
assert.equal(definition.type, 'flow-builder')
assert.deepEqual(definition.flow.blocks.map(({ id, kind }) => [id, kind]), [['trigger', 'trigger'], ['condition', 'condition'], ['action', 'action']])
for (const block of definition.flow.blocks) assert.ok(definition.options[block.kind].some(option => option.value === block.value))
assert.equal(new Set(definition.scenarios.map(item => item.id)).size, definition.scenarios.length)
for (const scenario of definition.scenarios) {
  assert.equal(typeof scenario.taskLinked, 'boolean')
  assert.equal(typeof scenario.checksPassed, 'boolean')
}

// Compile and mount the real SFC with Vue's in-memory renderer. No browser or services.
const descriptor = parse(source).descriptor
const compiled = compileScript(descriptor, { id: 'flow-builder-test', inlineTemplate: true })
const bundled = buildSync({ stdin: { contents: compiled.content, resolveDir: path.join(root, dir), sourcefile: 'MarginFlowBuilder.js' }, bundle: true, platform: 'node', format: 'cjs', external: ['vue'], write: false }).outputFiles[0].text
const componentModule = { exports: {} }
// Browser input directives are adapted to the in-memory host; model update handlers remain real.
const modelDirective = { mounted: (node, binding) => { node.props.value = binding.value }, updated: (node, binding) => { node.props.value = binding.value } }
const componentRequire = id => id === 'vue' ? { ...require('vue'), vModelText: modelDirective, vModelSelect: modelDirective } : require(id)
new Function('require', 'module', 'exports', bundled)(componentRequire, componentModule, componentModule.exports)
const renderer = createRenderer({
  createElement: tag => ({ tag, children: [], props: {} }),
  createText: text => ({ text }), createComment: text => ({ text }),
  setText: (node, text) => { node.text = text },
  setElementText: (node, text) => { node.text = text; node.children = [] },
  parentNode: node => node.parent,
  nextSibling: node => node.parent?.children[node.parent.children.indexOf(node) + 1],
  insert(node, parent, anchor) { node.parent = parent; const i = parent.children.indexOf(anchor); parent.children.splice(i < 0 ? parent.children.length : i, 0, node) },
  remove(node) { const siblings = node.parent.children; siblings.splice(siblings.indexOf(node), 1) },
  patchProp(node, key, oldValue, value) { node.props[key] = value },
})
const tree = { children: [] }
const events = { save: [], simulate: [] }
const runtimeDefinition = structuredClone(definition)
runtimeDefinition.scenarios.push({ id: 'green-no-task', label: 'Green CI without a task', pr: '#485', event: 'pr-merged', taskLinked: false, checksPassed: true })
const app = renderer.createApp(componentModule.exports.default, {
  definition: runtimeDefinition,
  onSave: payload => events.save.push(payload), onSimulate: payload => events.simulate.push(payload),
})
app.mount(tree)
const walk = (node) => [node, ...(node.children || []).flatMap(walk)]
const nodes = () => walk(tree)
const textOf = node => (node.text || '') + (node.children || []).map(textOf).join('')
const button = label => nodes().find(node => node.tag === 'button' && textOf(node) === label)
const field = label => nodes().find(node => node.tag === 'label' && textOf(node).startsWith(label)).children.find(node => ['input', 'select'].includes(node.tag))
const set = async (node, value) => { node.props['onUpdate:modelValue'](value); await nextTick() }
const click = async label => { const node = button(label); assert.ok(node, label); assert.ok(!node.props.disabled, `${label} must be enabled`); node.props.onClick(); await nextTick() }

async function main() {
  const { FLOW_BUILDER_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  for (const { field: key } of FLOW_BUILDER_SCHEMA) {
    let value = definition
    for (const part of key.split('.')) value = value[part]
    assert.notEqual(value, undefined, key)
  }
  assert.equal(field('Rule name').props.readonly, true)
  assert.equal(button('Save draft').props.disabled, true)
  await click('Test rule')
  assert.deepEqual(events.simulate.at(-1).outcomes.map(item => item.status), ['Matched', 'Passed', 'Would run'])
  await set(field('Test scenario'), 'unlinked-merge')
  assert.ok(!textOf(tree).includes('Would run'))
  await click('Test rule')
  assert.deepEqual(events.simulate.at(-1).outcomes.map(item => item.status), ['Matched', 'Blocked', 'Skipped'])
  await set(field('Test scenario'), 'opened')
  await click('Test rule')
  assert.deepEqual(events.simulate.at(-1).outcomes.map(item => item.status), ['Skipped', 'Skipped', 'Skipped'])
  await click('Edit')
  await set(field('Rule name'), '   ')
  assert.equal(button('Save draft').props.disabled, true)
  assert.equal(button('Test rule').props.disabled, true)
  assert.ok(nodes().some(node => node.props?.role === 'alert'))
  await set(field('Rule name'), 'Review merge')
  await set(field('Operation'), 'pr-opened')
  let prevented = false
  nodes().find(node => node.props?.onKeydown).props.onKeydown({ ctrlKey: true, key: 'Enter', preventDefault() { prevented = true } })
  await nextTick()
  assert.equal(prevented, true)
  assert.equal(events.simulate.at(-1).outcomes[2].status, 'Would run')
  await click('Save draft')
  assert.equal(events.save[0].flow.name, 'Review merge')
  assert.equal(definition.flow.name, 'Complete linked task after merge')
  await set(field('Rule name'), 'Another draft')
  assert.equal(events.save[0].flow.name, 'Review merge', 'Payload is isolated from subsequent edits')
  await click('Reset')
  assert.equal(field('Rule name').props.value, definition.flow.name)
  assert.equal(button('Reset').props.disabled, true)
  const condition = nodes().find(node => node.tag === 'button' && textOf(node).includes('Linked ClickUp task exists'))
  condition.props.onClick()
  await nextTick()
  await set(field('Operation'), 'checks-passed')
  await set(field('Test scenario'), 'green-no-task')
  await click('Test rule')
  assert.deepEqual(events.simulate.at(-1).outcomes.map(item => item.status), ['Matched', 'Passed', 'Blocked: no linked task'])
  const action = nodes().find(node => node.tag === 'button' && textOf(node).includes('Complete task and notify'))
  action.props.onClick()
  await nextTick()
  await set(field('Operation'), 'notify')
  await click('Test rule')
  assert.equal(events.simulate.at(-1).outcomes[2].status, 'Would run')
  assert.match(events.simulate.at(-1).summary, /Notify operator would run/)
  assert.equal(runtimeDefinition.flow.blocks[1].value, 'task-linked')
  app.unmount()
  console.log('flow-builder contract and interaction verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
