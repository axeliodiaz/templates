const { execFileSync } = require('node:child_process')
const assert = require('node:assert/strict')
const { test } = require('node:test')
const { mkdirSync } = require('node:fs')
mkdirSync('.artifacts', { recursive: true })
execFileSync('node_modules/.bin/esbuild', ['.vitepress/theme/agent-crew/crew.model.ts', '--bundle', '--platform=node', '--format=cjs', '--outfile=.artifacts/agent-crew-model.cjs'])
execFileSync('node_modules/.bin/esbuild', ['.vitepress/theme/agent-crew/crew.geometry.ts', '--bundle', '--platform=node', '--format=cjs', '--outfile=.artifacts/agent-crew-geometry.cjs'])
execFileSync('node_modules/.bin/esbuild', ['.vitepress/theme/agent-crew/crew.sample.ts', '--bundle', '--platform=node', '--format=cjs', '--outfile=.artifacts/agent-crew-sample.cjs'])
const m = require('../.artifacts/agent-crew-model.cjs')
const g = require('../.artifacts/agent-crew-geometry.cjs')
const s = require('../.artifacts/agent-crew-sample.cjs')
function agent(id, overrides = {}) {
  return { id, name: id, model: null, hue: 'c1', status: 'idle', activity: '', context: { used: null, limit: null }, tools: [], ...overrides }
}
function fixture() {
  return agent('lead', { status: 'working', children: [agent('researcher', { children: [agent('search')] }), agent('coder', { status: 'needs_you', children: [agent('linter'), agent('tests')] })] })
}
test('preorder normalization and counts preserve source order without changing source', () => {
  const root = fixture(), before = JSON.stringify(root)
  assert.deepEqual(m.validate(root), [])
  assert.deepEqual(m.normalize(root).map(n => n.id), ['lead', 'researcher', 'search', 'coder', 'linter', 'tests'])
  assert.deepEqual(m.counts(root), { working: 1, needsYou: 1, agents: 6 })
  assert.equal(JSON.stringify(root), before)
})
test('unknown context differs from real zero', () => {
  assert.equal(m.formatContext({ used: null, limit: 200000 }), 'n/a')
  assert.equal(m.formatContext({ used: 0, limit: 200000 }), '0 / 200k')
  assert.equal(m.contextLevel({ used: 0, limit: 200000 }).ratio, 0)
  assert.equal(m.formatContext({ used: 136000, limit: 200000 }), '136k / 200k')
  assert.equal(m.formatTokens(null), 'n/a'); assert.equal(m.formatTokens(0), '0')
})
test('context clamps finite ratios and follows exact level thresholds', () => {
  for (const [used, ratio, level] of [[-1, 0, 'work'], [79, .79, 'work'], [80, .8, 'late'], [94, .94, 'late'], [95, .95, 'over'], [200, 1, 'over']]) {
    assert.deepEqual(m.contextLevel({ used, limit: 100 }), { ratio, level })
  }
})
test('context rejects nonfinite or invalid denominators', () => {
  for (const value of [NaN, Infinity, -Infinity, null]) {
    assert.deepEqual(m.contextLevel({ used: value, limit: 100 }), { ratio: null, level: null })
  }
  for (const value of [NaN, Infinity, -Infinity, null, 0, -1]) {
    assert.deepEqual(m.contextLevel({ used: 10, limit: value }), { ratio: null, level: null })
  }
})
test('cost distinguishes missing, zero, tiny amounts, and invalid costs', () => {
  assert.equal(m.formatCost(null), 'n/a'); assert.equal(m.formatCost(0), '$0.00')
  assert.equal(m.formatCost(.52), '$0.52'); assert.equal(m.formatCost(.0049), '<$0.01')
  assert.equal(m.formatCost(.005), '$0.01')
  for (const value of [NaN, Infinity, -Infinity, -1]) assert.equal(m.formatCost(value), null)
})
test('time formats future, seconds, minutes, hours and days', () => {
  const start = Date.parse('2026-11-17T12:00:00Z')
  for (const [seconds, expected] of [[-10, '0s'], [10, '10s'], [252, '4m 12s'], [11100, '3h 05m'], [259200, '3d 0h']]) {
    assert.equal(m.formatDuration({ status: 'working', startedAt: new Date(start).toISOString() }, start + seconds * 1000), expected)
  }
  assert.equal(m.formatDuration({ status: 'working', startedAt: 'bad' }, start), 'n/a')
  assert.equal(m.formatDuration({ status: 'working', startedAt: new Date(start).toISOString() }, NaN), 'n/a')
})
test('nonworking duration needs an observed end and stays fixed', () => {
  const value = { status: 'done', startedAt: '2026-11-17T12:00:00Z', endedAt: '2026-11-17T12:01:00Z' }
  assert.equal(m.formatDuration(value, 0), '1m 0s')
  assert.equal(m.formatDuration({ ...value, endedAt: null }, 0), 'n/a')
})
test('duplicate ids reject even when separate objects or shared references', () => {
  const root = agent('lead', { children: [agent('x'), agent('x')] })
  assert(m.validate(root).includes('Invalid crew data: duplicate id "x"'))
  assert.throws(() => m.normalize(root), /duplicate id/)
  const shared = agent('shared')
  assert(m.validate(agent('lead', { children: [shared, shared] })).some(e => e.includes('duplicate id')))
})
test('cycles terminate with an error, not recursion overflow', () => {
  const root = fixture(); root.children[0].children.push(root)
  assert(m.validate(root).includes('Invalid crew data: hierarchy cycle'))
  assert.throws(() => m.handoffPath(root, 'lead', 'coder'), /cycle/)
})
test('malformed trees return errors', () => {
  for (const root of [null, [], {}, agent('x', { children: {} }), agent('x', { status: 'bogus' }), agent('x', { context: null }), agent('x', { tools: [{}] })]) assert(m.validate(root).length > 0)
})
test('deep valid trees are iterative', () => {
  let root = agent('0'); const first = root
  for (let i = 1; i < 5000; i++) { const child = agent(String(i)); root.children = [child]; root = child }
  assert.equal(m.normalize(first).length, 5000)
})
test('handoff crosses the common ancestor and supports root/same/missing endpoints', () => {
  const root = fixture()
  assert.deepEqual(m.handoffPath(root, 'search', 'tests'), ['search', 'researcher', 'lead', 'coder', 'tests'])
  assert.deepEqual(m.handoffPath(root, 'lead', 'linter'), ['lead', 'coder', 'linter'])
  assert.deepEqual(m.handoffPath(root, 'tests', 'coder'), ['tests', 'coder'])
  assert.deepEqual(m.handoffPath(root, 'coder', 'coder'), ['coder'])
  assert.deepEqual(m.handoffPath(root, 'missing', 'coder'), [])
})

test('formatting never rounds up token capacity or shows a negative context', () => {
  assert.equal(m.formatTokens(999500), '999k')
  assert.equal(m.formatTokens(1999), '1k')
  assert.equal(m.formatContext({ used: -1, limit: 200000 }), '0 / 200k')
  assert.equal(m.formatContext({ used: 999500, limit: 1000000 }), '999k / 1000k')
})

function assertNoOverlaps(rects, label) {
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j]
      const xOverlap = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)
      const yOverlap = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top)
      assert.ok(xOverlap <= 0 || yOverlap <= 0, `${label}: ${a.id} overlaps ${b.id} (${xOverlap}x${yOverlap})`)
    }
  }
}

test('tree layout stacks sibling leaves vertically under their parent with zero overlaps', () => {
  const allTrees = [
    ...s.projects().map(p => ({ label: p.id, root: p.root })),
    { label: 'onboarding-completed', root: s.applyStep('onboarding', s.STEP_COUNT - 1).root },
  ]
  for (const { label, root } of allTrees) {
    for (const width of [1440, 1200, 1000]) {
      const layout = g.layoutTree(root, 'tree', width)
      assertNoOverlaps(layout.rects, `${label}@${width}`)
      const wires = g.childWires(root, layout.rects)
      assert.equal(wires.length, m.normalize(root).length - 1)
    }
    const listLayout = g.layoutTree(root, 'list', 390)
    assertNoOverlaps(listLayout.rects, `${label}-list@390`)
  }

  const completed = s.applyStep('onboarding', s.STEP_COUNT - 1).root
  const byId = new Map(g.layoutTree(completed, 'tree', 1440).rects.map(r => [r.id, r]))
  const researcher = byId.get('researcher')
  const webSearch = byId.get('web-search')
  const coder = byId.get('coder')
  const linter = byId.get('linter')
  const testRunner = byId.get('test-runner')
  const reviewer = byId.get('reviewer')
  const docsWriter = byId.get('docs-writer')

  assert.ok(webSearch.left > researcher.left && webSearch.left + webSearch.width < coder.left)
  assert.ok(linter.left > coder.left && linter.left === testRunner.left)
  assert.ok(testRunner.top >= linter.top + linter.height)
  assert.ok(testRunner.left + testRunner.width < reviewer.left)
  assert.ok(docsWriter.left > reviewer.left)
})

test('completed onboarding state puts Test runner handoff on Coder, not as a self-handoff on Test runner', () => {
  const completed = s.applyStep('onboarding', s.STEP_COUNT - 1).root
  const byId = new Map(m.normalize(completed).map(a => [a.id, a]))
  assert.equal(byId.get('lead').activity, 'Merge PR #318?')
  assert.equal(byId.get('lead').status, 'needs_you')
  assert.deepEqual(byId.get('coder').last, { from: 'Test runner', text: '214/214 pass' })
  assert.equal(byId.get('test-runner').last, undefined)
})

test('tree layout prevents overlaps even when leaves have trays or deeper descendants', () => {
  const deep = agent('lead', {
    tools: [{ id: 't', name: 'Tool', icon: 'x' }],
    children: [
      agent('a', {
        tools: [{ id: 't1', name: 'Tool', icon: 'x' }],
        children: [
          agent('a1', {
            last: { from: 'a', text: 'handoff' },
            children: [agent('a1-sub', { last: { from: 'a1', text: 'nested' } })],
          }),
          agent('a2', { last: { from: 'a', text: 'second' } }),
        ],
      }),
      agent('b', { children: [agent('b1'), agent('b2'), agent('b3')] }),
    ],
  })
  const layout = g.layoutTree(deep, 'tree', 1200)
  assertNoOverlaps(layout.rects, 'deep-tree')
})

test('desktop docs columns stay in scaled tree mode while phone widths use list mode', () => {
  assert.ok(g.LIST_BREAKPOINT <= 560 && g.LIST_BREAKPOINT >= 480)
  assert.ok(340 < g.LIST_BREAKPOINT, 'phone stage width must use list mode')
  assert.ok(678 >= g.LIST_BREAKPOINT, 'docs column width with both sidebars must use tree mode')

  const root = s.applyStep('onboarding', s.STEP_COUNT - 1).root
  const narrowDesktop = g.layoutTree(root, 'tree', 678)
  const scale = g.treeScaleForWidth(678, narrowDesktop.width)
  assert.ok(scale > 0 && scale < 1, 'narrow desktop column scales tree down to fit')
  assert.ok(narrowDesktop.width * scale <= 678 + 0.01, 'scaled tree fits stage without overflow')
  assertNoOverlaps(
    narrowDesktop.rects.map(r => ({ ...r, left: r.left * scale, top: r.top * scale, width: r.width * scale, height: r.height * scale })),
    'scaled-docs-column@678',
  )

  const wideDesktop = g.layoutTree(root, 'tree', 1400)
  assert.equal(g.treeScaleForWidth(1400, wideDesktop.width), 1)
})
