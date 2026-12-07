const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/empty-state/'
const component = read(`${base}MarginEmptyState.vue`)
const doc = read(`${base}MarginEmptyStateDoc.vue`)
const agent = read('margin/agent-instructions/empty-state.md')
const css = read('.vitepress/theme/margin-empty-state.css')
const definition = JSON.parse(read(`${base}empty-state.json`))

async function main() {
  assert.equal(definition.type, 'empty-state')
  assert.deepEqual(definition.scenarios.map((item) => item.id), ['first-use', 'no-results', 'cleared'])
  const actionIds = ['start-session', 'open-history', 'clear-filters', 'edit-menu', 'open-queue', 'view-hoy']
  assert.deepEqual(definition.scenarios.flatMap((item) => [item.primary.id, item.secondary.id]), actionIds)
  for (const scenario of definition.scenarios) {
    for (const field of ['id', 'number', 'label', 'surface', 'context', 'title', 'detail', 'icon', 'reason', 'guidance', 'resultTitle']) assert.ok(scenario[field])
    assert.equal(typeof scenario.initialQuery, 'string')
    for (const action of [scenario.primary, scenario.secondary]) assert.ok(action.label)
    assert.equal(new Set(scenario.items.map((item) => item.id)).size, scenario.items.length)
    for (const item of scenario.items) for (const field of ['id', 'title', 'detail', 'status']) assert.ok(item[field])
  }
  for (const field of ['id', 'title', 'detail', 'status']) assert.ok(definition.newSession[field])
  const { EMPTY_STATE_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  for (const key of Object.keys(definition)) assert.ok(EMPTY_STATE_SCHEMA.some(({ field }) => field === key), `Schema missing ${key}`)
  for (const id of actionIds) assert.ok(EMPTY_STATE_SCHEMA.some(({ role }) => role.includes(id)))
  const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  for (const text of [doc, agent]) {
    let last = -1
    for (const heading of headings) {
      const next = text.indexOf(heading)
      assert.ok(next > last, `Missing/out-of-order heading ${heading}`)
      last = next
    }
    for (const term of ['scenario-change', 'actionId', 'definition', 'theme', 'prefers-reduced-motion: reduce', 'var(--motion-duration)']) assert.ok(text.includes(term))
    assert.doesNotMatch(text, /MarginAffectUiPattern/)
  }
  assert.match(read('margin/empty-state.md'), /theme\/empty-state\/MarginEmptyStateDoc.vue/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/empty-state/)
  assert.match(read('.vitepress/theme/index.ts'), /import '.\/margin-empty-state.css'/)
  assert.match(doc, /MarginExampleTabs/)
  assert.match(doc, /EMPTY_STATE_SCHEMA/)
  assert.match(read(`${base}MarginEmptyStateDemo.vue`), /marginGuidePreviewDark/)
  for (const token of ['surface', 'bg', 'ink', 'muted', 'line', 'soft', 'motion-duration']) assert.ok(css.includes(`var(--${token}`))
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /transition: none/)
  assert.match(css, /max-width: 860px/)
  assert.match(css, /max-width: 560px/)
  for (const attr of ['aria-pressed', 'aria-live="polite"', 'aria-atomic="true"', 'role="status"', 'aria-hidden="true"', '<label']) assert.ok(component.includes(attr))
  assert.doesNotMatch(component, /MarginAffectUiPattern/)

  // Exercise the actual setup logic with Vue reactivity, without a browser or compiled bundle.
  const vue = require('vue')
  const motionStub = require('./margin-example-motion-stub.cjs')
  const props = vue.reactive({ definition, theme: 'margin' })
  const events = []
  const original = JSON.stringify(definition)
  const script = component.match(/<script setup>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm, '')
  const state = vm.runInNewContext(`(function () { ${script}; return { scenarioId, query, owner, status, outcome, notice, searchInput, items, resultTitle, reset, selectScenario, act } })()`, {
    ...vue, ...motionStub, emptyStateDef: definition, defineProps: () => props, defineEmits: () => (...args) => events.push(args),
  })
  assert.equal(state.items.value.length, 0)
  await state.act('start-session')
  assert.equal(state.items.value[0].id, definition.newSession.id)
  await state.act('start-session')
  assert.equal(state.items.value.length, 1, 'Starting twice must be deterministic')
  const payload = events.at(-1)[1]
  assert.equal(payload.scenarioId, 'first-use')
  assert.equal(payload.actionId, 'start-session')
  payload.items[0].title = 'Changed by consumer'
  assert.notEqual(definition.newSession.title, payload.items[0].title)
  await state.act('open-history')
  assert.equal(state.items.value.length, 2)
  state.selectScenario('no-results')
  assert.equal(events.at(-1)[0], 'scenario-change')
  assert.equal(events.at(-1)[1], 'no-results')
  assert.equal(state.items.value.length, 0)
  let focused = false
  state.searchInput.value = { focus: () => { focused = true } }
  await state.act('edit-menu')
  assert.equal(focused, true)
  await state.act('clear-filters')
  assert.equal(state.query.value, '')
  assert.equal(state.owner.value, 'All')
  assert.equal(state.status.value, 'All')
  assert.equal(state.items.value.length, 2)
  state.owner.value = 'Team'
  assert.equal(state.items.value.length, 1)
  state.status.value = 'Ready'
  assert.equal(state.items.value.length, 0)
  state.owner.value = 'All'
  state.status.value = 'All'
  state.query.value = '  PR AUTO-PILOT  '
  assert.equal(state.items.value.length, 1)
  state.query.value = 'no matching session'
  assert.equal(state.items.value.length, 0)
  state.reset()
  assert.equal(state.query.value, 'deployment')
  assert.equal(state.owner.value, 'You')
  assert.equal(state.status.value, 'Waiting')
  state.selectScenario('cleared')
  assert.equal(state.items.value.length, 0)
  await state.act('open-queue')
  assert.equal(state.items.value[0].id, definition.scenarios[2].items[0].id)
  await state.act('view-hoy')
  assert.equal(state.resultTitle.value, 'Hoy · Follow-up work')
  state.reset()
  assert.equal(state.items.value.length, 0)
  props.definition = { ...definition, footerNote: 'Updated fixture' }
  await vue.nextTick()
  assert.equal(state.scenarioId.value, 'first-use')
  assert.equal(state.items.value.length, 0)
  assert.equal(JSON.stringify(definition), original, 'Interactions must not mutate the fixture')
  console.log('empty-state contract and interaction verification: PASS')
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
