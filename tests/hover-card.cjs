const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/hover-card/'
const component = read(`${base}MarginHoverCard.vue`)
const doc = read(`${base}MarginHoverCardDoc.vue`)
const agent = read('margin/agent-instructions/hover-card.md')
const css = read('.vitepress/theme/margin-hover-card.css')
const definition = JSON.parse(read(`${base}hover-card.json`))

async function main() {
  assert.equal(definition.type, 'hover-card')
  assert.equal(definition.pullRequests.length, 2)
  assert.equal(new Set(definition.pullRequests.map(pr => pr.id)).size, definition.pullRequests.length)
  for (const pr of definition.pullRequests) {
    for (const field of ['id', 'number', 'repository', 'title', 'summary', 'state', 'author', 'updated', 'branch', 'base', 'worktree', 'additions', 'deletions', 'approvals', 'unresolvedNotes', 'checks']) {
      assert.ok(Object.hasOwn(pr, field), `${pr.id} missing ${field}`)
      assert.ok(doc.includes(field) && agent.includes(field), `${field} must be documented`)
    }
    assert.ok(['Open', 'Draft'].includes(pr.state))
    for (const field of ['number', 'additions', 'deletions', 'approvals', 'unresolvedNotes']) assert.ok(Number.isInteger(pr[field]) && pr[field] >= 0)
    assert.equal(new Set(pr.checks.map(c => c.name)).size, pr.checks.length)
    for (const check of pr.checks) assert.ok(['Passed', 'Running', 'Failed', 'Queued'].includes(check.state))
  }
  const { HOVER_CARD_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  for (const key of Object.keys(definition)) assert.ok(HOVER_CARD_SCHEMA.some(row => row.field === key), `Schema missing ${key}`)
  for (const field of Object.keys(definition.pullRequests[0])) assert.ok(HOVER_CARD_SCHEMA.find(row => row.field === 'pullRequests').role.includes(field))
  const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  for (const text of [doc, agent]) {
    let previous = -1
    for (const heading of headings) {
      const current = text.indexOf(heading)
      assert.ok(current > previous, `Missing or out-of-order ${heading}`)
      previous = current
    }
    for (const token of ['openDelay', 'closeDelay', 'theme', 'repository', 'number', 'Escape', 'var(--motion-duration)', 'prefers-reduced-motion: reduce']) assert.ok(text.includes(token), `Missing ${token}`)
  }
  assert.match(read('margin/hover-card.md'), /theme\/hover-card\/MarginHoverCardDoc.vue/)
  assert.match(read('margin/hover-card.md'), /https:\/\/templates.axeldiaz.com\/margin\/hover-card/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/hover-card/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-hover-card.css'/)
  assert.match(doc, /MarginExampleTabs/)
  assert.match(doc, /HOVER_CARD_SCHEMA/)
  assert.match(read(`${base}MarginHoverCardDemo.vue`), /role="status"/)
  assert.doesNotMatch(component + doc + agent, /MarginAffectUiPattern/)
  for (const token of ['aria-expanded', 'aria-controls', 'aria-labelledby', 'role="region"', 'v-show', '@focusout', '@keydown.esc', '@pointerenter', '@pointerleave', '@click', 'No related pull requests yet.']) assert.ok(component.includes(token), `Missing ${token}`)
  for (const token of ['var(--surface', 'var(--ink', 'var(--muted', 'var(--line', 'var(--soft', 'var(--motion-duration)', 'outline: 2px solid #6389ea', 'outline-offset: 3px', 'prefers-reduced-motion: reduce', 'max-width: 860px', 'max-width: 560px']) assert.ok(css.includes(token), `CSS missing ${token}`)

  // Exercise the component's actual setup handlers with deterministic timers.
  // No browser globals are needed during setup (VitePress SSR).
  let nextTimer = 0
  const timers = new Map()
  const events = []
  let cleanup, definitionChanged
  const script = component.match(/<script setup>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm, '')
  const motionStub = require('./margin-example-motion-stub.cjs')
  const context = {
    ...motionStub,
    hoverCardDef: definition,
    defineProps: fields => Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, key === 'definition' ? value.default() : value.default])),
    defineEmits: () => (...args) => events.push(args),
    ref: value => ({ value }), useId: () => 'instance-1',
    watch: (_, callback) => { definitionChanged = callback },
    onBeforeUnmount: callback => { cleanup = callback },
    setTimeout: (callback, delay) => { timers.set(++nextTimer, { callback, delay }); return nextTimer },
    clearTimeout: id => timers.delete(id),
  }
  vm.createContext(context)
  vm.runInContext(`${script}\nglobalThis.api = { activeId, show, enter, leave, blur, dismiss, closeFromPanel, openPullRequest, panelId }`, context)
  const api = context.api
  const flush = () => { const pending = [...timers.values()]; timers.clear(); pending.forEach(t => t.callback()) }
  api.enter({ pointerType: 'mouse' }, 'relay-517')
  assert.equal(api.activeId.value, null)
  assert.equal([...timers.values()][0].delay, 180)
  flush()
  assert.equal(api.activeId.value, 'relay-517')
  context.document = { activeElement: {} }
  api.leave({ currentTarget: { contains: () => false } })
  assert.equal([...timers.values()][0].delay, 220)
  api.enter({ pointerType: 'mouse' }, 'relay-517') // cross into the preview before close delay
  flush()
  assert.equal(api.activeId.value, 'relay-517')
  api.leave({ currentTarget: { contains: () => true } })
  assert.equal(timers.size, 0, 'Focus within preview protects it from pointer exit')
  api.leave({ currentTarget: { contains: () => false } })
  flush()
  assert.equal(api.activeId.value, null)
  api.enter({ pointerType: 'touch' }, 'relay-517')
  assert.equal(timers.size, 0, 'Touch does not start a hover timer')
  api.show('relay-522')
  assert.equal(api.activeId.value, 'relay-522')
  api.blur({ currentTarget: { contains: () => true }, relatedTarget: {} })
  assert.equal(api.activeId.value, 'relay-522')
  api.blur({ currentTarget: { contains: () => false }, relatedTarget: null })
  assert.equal(api.activeId.value, null)
  api.show('relay-517')
  let restored = false
  api.closeFromPanel({ currentTarget: { closest: () => ({ querySelector: () => ({ focus: () => { restored = true; api.show('relay-517') } }) }) } })
  assert.ok(restored)
  assert.equal(api.activeId.value, null, 'Restoring chip focus must not reopen on Escape')
  assert.equal(events.length, 0, 'Hover, focus, and dismiss never navigate')
  api.openPullRequest(definition.pullRequests[0])
  assert.equal(JSON.stringify(events), JSON.stringify([['open', { id: 'relay-517', repository: 'relay', number: 517 }]]))
  api.enter({ pointerType: 'mouse' }, 'relay-517')
  definitionChanged()
  flush()
  assert.equal(api.activeId.value, null)
  api.enter({ pointerType: 'mouse' }, 'relay-517')
  cleanup()
  assert.equal(timers.size, 0, 'Unmount clears pending work')
  assert.notEqual(api.panelId('relay-517'), api.panelId('relay-522'))
  console.log('hover-card contract and interaction verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
