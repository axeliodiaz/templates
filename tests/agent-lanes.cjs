const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const Vue = require('vue')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/agent-lanes/'
const definition = JSON.parse(read(base + 'agent-lanes.json'))
const source = read(base + 'MarginAgentLanes.vue')
const doc = read(base + 'MarginAgentLanesDoc.vue')
const agent = read('margin/agent-instructions/agent-lanes.md')
const css = read('.vitepress/theme/margin-agent-lanes.css')

async function main() {
  const { AGENT_LANES_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  assert.equal(definition.type, 'agent-lanes')
  for (const field of ['type', 'mission', 'lanes', 'lanes[].phases']) {
    assert.ok(AGENT_LANES_SCHEMA.some(row => row.field === field), `schema documents ${field}`)
  }
  assert.deepEqual(Object.keys(definition).sort(), ['lanes', 'mission', 'type'])
  const phases = definition.lanes.flatMap(lane => lane.phases)
  const byId = new Map(phases.map(phase => [phase.id, phase]))
  assert.equal(byId.size, phases.length, 'unique phase ids')
  assert.equal(new Set(definition.lanes.map(lane => lane.id)).size, definition.lanes.length)
  assert.ok(byId.has(definition.mission.defaultSelectedId))
  assert.ok(Number.isInteger(definition.mission.slots) && definition.mission.slots > 0)
  assert.ok(definition.mission.ticks.length >= 2)
  assert.deepEqual([...new Set(phases.map(p => p.status))].sort(), ['blocked', 'completed', 'queued', 'running'])
  for (const phase of phases) {
    assert.ok(Number.isInteger(phase.start) && Number.isInteger(phase.end))
    assert.ok(0 <= phase.start && phase.start < phase.end && phase.end <= definition.mission.slots)
    for (const field of ['id', 'title', 'status', 'start', 'end', 'time', 'detail']) assert.ok(field in phase)
    const seen = new Set([phase.id])
    let current = phase
    while (current.dependsOn) {
      assert.ok(byId.has(current.dependsOn), 'dependency exists')
      assert.ok(!seen.has(current.dependsOn), 'dependency graph is acyclic')
      seen.add(current.dependsOn)
      current = byId.get(current.dependsOn)
    }
    if (phase.status === 'blocked') assert.ok(phase.blocker)
  }
  const headings = [
    ['preview-code', 'Preview / Code'], ['when-to-use', 'When to use'],
    ['when-not-to-use', 'When not to use'], ['installation', 'Installation'], ['usage', 'Usage'],
    ['api-reference', 'API reference'], ['keyboard-interactions', 'Keyboard interactions'],
    ['accessibility', 'Accessibility'], ['motion', 'Motion'], ['responsive-behavior', 'Responsive behavior'],
    ['notes-for-ai', 'Notes for AI'],
  ]
  let docIndex = -1, agentIndex = -1
  for (const [id, title] of headings) {
    const nextDoc = doc.indexOf(`<h2 id="${id}">${title}</h2>`)
    const nextAgent = agent.indexOf(`## ${title}`)
    assert.ok(nextDoc > docIndex, `doc section ${title}`)
    assert.ok(nextAgent > agentIndex, `agent section ${title}`)
    docIndex = nextDoc; agentIndex = nextAgent
  }
  assert.match(read('margin/agent-lanes.md'), /theme\/agent-lanes\/MarginAgentLanesDoc.vue/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/agent-lanes/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-agent-lanes.css'/)
  assert.match(doc, /MarginExampleTabs/)
  assert.match(doc, /AGENT_LANES_SCHEMA/)
  assert.match(read(base + 'MarginAgentLanesDemo.vue'), /marginGuidePreviewDark/)
  for (const text of [doc, agent]) {
    for (const term of ['definition', 'dependsOn', 'defaultSelectedId', 'unblock', 'select', 'ArrowLeft', 'Home', 'prefers-reduced-motion: reduce', 'var(--motion-duration)']) assert.ok(text.includes(term), term)
    assert.doesNotMatch(text, /MarginAffectUiPattern/)
  }
  assert.match(css, /outline: 2px solid #6389ea; outline-offset: 3px/)
  assert.match(css, /var\(--surface/)
  assert.match(css, /var\(--ink/)
  assert.match(css, /var\(--motion-duration/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
  assert.match(css, /@media \(max-width: 860px\)/)
  assert.match(css, /@media \(max-width: 560px\)/)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-al/)
  for (const file of ['MarginAgentLanes.vue', 'MarginAgentLanesDemo.vue', 'MarginAgentLanesDoc.vue']) {
    const { descriptor, errors } = parse(read(base + file))
    assert.deepEqual(errors, [])
    compileScript(descriptor, { id: file })
    const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file })
    assert.deepEqual(template.errors, [], `${file} template compiles`)
  }

  // Execute the real SFC with Vue's renderer: no duplicated state machine in this test.
  const { descriptor } = parse(source)
  let compiled = compileScript(descriptor, { id: 'agent-lanes-test', inlineTemplate: true }).content
  compiled = compiled.replace(/import\s*\{([^}]+)\}\s*from ['"]vue['"]/g, (_, names) =>
    `const {${names.replace(/\bas\b/g, ':')}} = require('vue')`)
    .replace(/import agentLanesDef from ['"]\.\/agent-lanes.json['"]/, 'const agentLanesDef = definition')
    .replace('export default', 'return')
  const Component = new Function('require', 'definition', compiled)(require, definition)
  let focused
  function node(type, text = '') {
    return { type, text, props: {}, children: [], parent: null,
      focus() { focused = this },
      querySelectorAll(tag) { return all(this, n => n.type === tag) },
    }
  }
  function all(current, predicate) {
    return current.children.flatMap(child => [ ...(predicate(child) ? [child] : []), ...all(child, predicate) ])
  }
  const renderer = Vue.createRenderer({
    createElement: type => node(type), createText: text => node('#text', text), createComment: text => node('#comment', text),
    setText: (n, text) => { n.text = text },
    setElementText: (n, text) => { n.children = []; n.text = text },
    patchProp: (n, key, prev, next) => { n.props[key] = next },
    insert(n, parent, anchor = null) {
      if (n.parent) n.parent.children.splice(n.parent.children.indexOf(n), 1)
      n.parent = parent
      const index = anchor ? parent.children.indexOf(anchor) : -1
      if (index < 0) parent.children.push(n); else parent.children.splice(index, 0, n)
    },
    remove(n) { n.parent.children.splice(n.parent.children.indexOf(n), 1); n.parent = null },
    parentNode: n => n.parent,
    nextSibling: n => n.parent?.children[n.parent.children.indexOf(n) + 1] || null,
  })
  const snapshot = Vue.ref(structuredClone(definition))
  const events = { select: [], unblock: [] }
  const tree = node('root')
  const app = renderer.createApp({ render: () => Vue.h(Component, {
    definition: snapshot.value,
    onSelect: payload => events.select.push(payload), onUnblock: payload => events.unblock.push(payload),
  }) })
  app.mount(tree)
  const find = predicate => all(tree, predicate)
  const textOf = n => n.type === '#comment' ? '' : n.text + n.children.map(textOf).join('')
  const button = label => find(n => n.type === 'button' && textOf(n) === label)[0]
  const phaseButton = id => find(n => n.type === 'button' && n.props['aria-label']?.includes(byId.get(id).title))[0]
  const click = async n => { assert.ok(n, 'target exists'); n.props.onClick(); await Vue.nextTick() }
  const selectedButtons = () => find(n => n.type === 'button' && n.props['aria-label'] && n.props['aria-pressed'])
  assert.equal(selectedButtons().length, 1)
  assert.equal(selectedButtons()[0], phaseButton('submit'))
  assert.match(textOf(tree), /Reviewer → Resolver/)
  await click(button('Request unblock'))
  assert.deepEqual(events.unblock, [{ missionId: definition.mission.id, laneId: 'resolver', phaseId: 'submit', dependsOn: 'verify' }])
  assert.match(textOf(tree), /mission state is unchanged/)
  assert.equal(snapshot.value.lanes[2].phases[1].status, 'blocked')
  await click(phaseButton('verify'))
  assert.deepEqual(events.select.at(-1), { laneId: 'reviewer', phaseId: 'verify' })
  assert.equal(button('Request unblock'), undefined)
  await click(button('Blocked'))
  assert.equal(find(n => n.props.class === 'mg-al__lane').length, 1)
  assert.match(textOf(tree), /Patch \+ test/, 'filtered lane retains contextual phases')
  assert.equal(selectedButtons()[0], phaseButton('tests'), 'hidden selection falls back')
  await click(button('Running'))
  assert.equal(find(n => n.props.class === 'mg-al__lane').length, 1)
  assert.match(textOf(tree), /Check retry diff/)
  await click(button('Reset view'))
  assert.equal(find(n => n.props.class === 'mg-al__lane').length, 4)
  assert.equal(selectedButtons()[0], phaseButton('submit'))
  assert.equal(events.select.length, 1, 'reset / filter fallback emit no select')
  const track = find(n => n.props['aria-label'] === 'Planner phases')[0]
  const buttons = track.querySelectorAll('button')
  for (const [key, target, expected] of [
    ['ArrowRight', buttons[0], buttons[1]], ['ArrowRight', buttons[1], buttons[0]],
    ['ArrowLeft', buttons[0], buttons[1]], ['Home', buttons[1], buttons[0]], ['End', buttons[0], buttons[1]],
  ]) {
    let prevented = false
    track.props.onKeydown({ key, target, currentTarget: track, preventDefault() { prevented = true } })
    assert.ok(prevented)
    assert.equal(focused, expected)
  }
  assert.equal(selectedButtons()[0], phaseButton('submit'), 'focus does not activate')
  snapshot.value = { ...structuredClone(definition), lanes: [] }
  await Vue.nextTick()
  assert.match(textOf(tree), /No all lanes/)
  assert.equal(find(n => n.type === 'aside').length, 0, 'no stale detail on empty replacement')
  snapshot.value = structuredClone(definition)
  await Vue.nextTick()
  await click(button('Blocked'))
  snapshot.value.lanes[2].phases[1].status = 'completed'
  await Vue.nextTick()
  assert.equal(find(n => n.props.class === 'mg-al__lane').length, 4, 'confirmed snapshot resets filter')
  await click(button('Blocked'))
  assert.match(textOf(tree), /No blocked lanes/)
  assert.equal(find(n => n.type === 'aside').length, 0)
  assert.deepEqual(definition.lanes[2].phases[1].status, 'blocked', 'fixture never mutated')
  assert.equal(find(n => n.props.role === 'status')[0].props['aria-live'], 'polite')
  app.unmount()
  console.log('agent-lanes contract + Vue interaction verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
