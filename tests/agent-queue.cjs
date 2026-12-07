const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const { transformSync } = require('esbuild')
const { nextTick } = require('vue')

const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const folder = '.vitepress/theme/agent-queue/'
const definition = JSON.parse(read(folder + 'agent-queue.json'))
const source = read(folder + 'MarginAgentQueue.vue')
const doc = read(folder + 'MarginAgentQueueDoc.vue')
const agent = read('margin/agent-instructions/agent-queue.md')
const css = read('.vitepress/theme/margin-agent-queue.css')

assert.equal(definition.type, 'agent-queue')
const { queue } = definition
assert.ok(Number.isInteger(queue.concurrency) && queue.concurrency > 0 && queue.concurrency <= queue.maxConcurrency)
assert.equal(typeof queue.paused, 'boolean')
assert.equal(new Set(queue.jobs.map(job => job.id)).size, queue.jobs.length)
const occupied = new Set()
for (const job of queue.jobs) {
  for (const field of ['id', 'title', 'project', 'reference', 'kind', 'status']) assert.ok(job[field])
  assert.ok(['review', 'resolve'].includes(job.kind))
  assert.ok(['queued', 'running', 'blocked', 'completed'].includes(job.status))
  if (job.status === 'running') {
    assert.ok(Number.isInteger(job.slot) && job.slot >= 1 && job.slot <= queue.concurrency)
    assert.ok(!occupied.has(job.slot))
    occupied.add(job.slot)
  } else assert.equal(job.slot, null)
}
for (const text of [doc, agent]) {
  let previous = -1
  for (const heading of ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']) {
    const index = text.indexOf(heading)
    assert.ok(index > previous, `Missing or misplaced ${heading}`)
    previous = index
  }
  for (const contract of ['definition', 'theme', 'concurrency', 'maxConcurrency', 'paused', 'jobs', 'jobId', 'dispatch', 'complete', 'retry', 'reset']) assert.ok(text.includes(contract), contract)
}
assert.match(read('margin/agent-queue.md'), /theme\/agent-queue\/MarginAgentQueueDoc.vue/)
assert.match(read('.vitepress/config.mts'), /\/margin\/agent-queue/)
assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-agent-queue.css'/)
assert.match(read(folder + 'MarginAgentQueueDemo.vue'), /MarginAgentQueue theme="margin"/)
for (const token of ['--surface', '--ink', '--muted', '--line', '--soft', '--motion-duration']) assert.ok(css.includes(`var(${token}`))
assert.match(css, /outline: 2px solid #6389ea/)
assert.match(css, /outline-offset: 3px/)
assert.match(css, /prefers-reduced-motion: reduce/)
assert.match(css, /transition: none/)
assert.match(css, /max-width: 860px/)
assert.match(css, /max-width: 560px/)
assert.doesNotMatch(source + doc + agent, /MarginAffectUiPattern/)
assert.match(doc, /MarginExampleTabs/)
assert.match(doc, /AGENT_QUEUE_SCHEMA/)
assert.match(source, /role="status" aria-live="polite" aria-atomic="true"/)
assert.match(source, /:aria-pressed="paused"/)
assert.match(source, /:disabled="!canDispatch"/)
assert.match(source, /<ol /)
assert.match(source, /<label>Concurrency/)

// Compile the actual Vue source, then exercise its state transitions rather than a duplicate model.
function loadComponent(file, inlineTemplate = false) {
  const { descriptor, errors } = parse(read(file))
  assert.deepEqual(errors, [])
  const template = compileTemplate({ source: descriptor.template.content, filename: file, id: 'queue-test' })
  assert.deepEqual(template.errors, [])
  const compiled = compileScript(descriptor, { id: 'queue-test', inlineTemplate })
  const code = transformSync(compiled.content, { format: 'cjs', loader: 'js' }).code
  if (!file.endsWith('/MarginAgentQueue.vue')) return
  const module = { exports: {} }
  const motionStub = require('./margin-example-motion-stub.cjs')
  vm.runInNewContext(code, {
    module, exports: module.exports, ...motionStub,
    require: (id) => {
      if (id === './agent-queue.json') return definition
      if (String(id).includes('margin-example-motion')) return motionStub
      return require(id)
    },
  })
  return module.exports.default
}

async function main() {
  const schema = (await import('../.vitepress/theme/margin-example-schemas.mjs')).AGENT_QUEUE_SCHEMA
  for (const { field } of schema) {
    let value = definition
    for (const segment of field.split('.')) value = value[segment]
    assert.notEqual(value, undefined, `Schema path ${field} missing from fixture`)
  }
  assert.equal(schema.length, 7)
  loadComponent(folder + 'MarginAgentQueueDoc.vue')
  loadComponent(folder + 'MarginAgentQueueDemo.vue')
  const events = []
  const original = JSON.stringify(definition)
  const component = loadComponent(folder + 'MarginAgentQueue.vue')
  const state = component.setup({ definition, theme: 'margin' }, { expose() {}, emit: (...args) => events.push(args) })
  assert.equal(state.queued.value.length, 3)
  assert.equal(state.running.value.length, 3)
  state.dispatch()
  assert.equal(state.running.value.at(-1).id, 'general-stats')
  assert.equal(state.running.value.at(-1).slot, 4)
  assert.equal(state.canDispatch.value, false)
  const length = events.length
  state.dispatch()
  assert.equal(events.length, length, 'full workers cannot claim more jobs')
  state.togglePause()
  state.complete('review-517')
  assert.equal(state.canDispatch.value, false, 'pause blocks dispatch after completion')
  state.dispatch()
  assert.equal(state.queued.value.length, 2)
  state.togglePause()
  state.dispatch()
  assert.equal(state.running.value.find(job => job.id === 'worktree-cleanup').slot, 1)
  state.retry('handoff')
  assert.deepEqual(Array.from(state.queued.value, job => job.id), ['hover-card', 'handoff'])
  assert.equal(state.blocked.value.length, 0)
  state.setConcurrency({ target: { value: '2' } })
  assert.equal(state.concurrency.value, 4, 'occupied higher slots cannot be hidden')
  state.setConcurrency({ target: { value: '6' } })
  assert.equal(state.concurrency.value, 4)
  state.setConcurrency({ target: { value: '5' } })
  assert.equal(state.concurrency.value, 5)
  state.dispatch()
  state.dispatch()
  assert.equal(state.running.value.length, 5)
  state.complete('review-522')
  state.dispatch()
  assert.equal(state.queued.value.length, 0)
  assert.equal(state.canDispatch.value, false)
  events.at(-1)[1].jobs[0].title = 'Consumer mutation'
  assert.notEqual(state.jobs.value[0].title, 'Consumer mutation')
  assert.equal(JSON.stringify(definition), original, 'input fixture stays immutable')
  const eventCount = events.length
  state.complete('missing')
  state.retry('missing')
  assert.equal(events.length, eventCount)
  state.resetPreview()
  assert.equal(JSON.stringify(state.jobs.value), JSON.stringify(definition.queue.jobs))
  assert.equal(events.at(-1)[1].action, 'reset')
  assert.equal(events.at(-1)[1].jobId, null)
  await nextTick()
  const { renderToString } = require('vue/server-renderer')
  const { createSSRApp } = require('vue')
  const html = await renderToString(createSSRApp(loadComponent(folder + 'MarginAgentQueue.vue', true)))
  assert.match(html, /Maestro work queue/)
  assert.match(html, /Auto-Worker 4/)
  assert.match(html, /General Tasks stats polish/)
  assert.match(html, /1\/4/)
  console.log('agent-queue contract and behavior verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
