const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const root = path.resolve(__dirname, '..')
const jsonPath = path.join(root, '.vitepress/theme/agent-flame-graph/flame-graph.json')
const layoutModuleUrl = pathToFileURL(
  path.join(root, '.vitepress/theme/agent-flame-graph/flame-graph-layout.mjs'),
).href

const def = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))

test('flame-graph.json matches affectUI Ship v2.4 run metadata and hierarchy', () => {
  assert.equal(def.type, 'flame-graph')
  assert.equal(def.run.title, 'Ship v2.4')
  assert.equal(def.run.statusLabel, 'Live')
  assert.equal(def.run.durationSummary, '2m 04s')
  assert.equal(def.run.tokensSummary, '169.4K tokens')
  assert.equal(def.run.costSummary, '$3.10')
  assert.ok(def.spans.length >= 30, 'dense multi-level fixture')

  const byId = new Map(def.spans.map((s) => [s.id, s]))
  assert.equal(byId.get('orchestrator').durationSec, 124)
  assert.equal(byId.get('coder').durationSec, 71)
  assert.equal(byId.get('test-runner').durationSec, 40)
  assert.equal(byId.get('assertion-failure').status, 'error')

  const maxDepth = def.spans.reduce((m, s) => Math.max(m, s.depth), 0)
  assert.ok(maxDepth >= 7, `expected 8+ levels, got max depth index ${maxDepth}`)

  assert.equal(byId.get('repro').parentId, 'test-runner')
  assert.equal(byId.get('shard-1-shell').parentId, 'shard-1-haiku')
})

test('computeFlameLayout keeps every child within its parent bounds across modes and zoom', async () => {
  const { computeFlameLayout } = await import(layoutModuleUrl)

  for (const mode of ['time', 'tokens', 'cost']) {
    const layout = computeFlameLayout(def, mode)
    assert.ok(layout.rows.length >= 8, `rows depth in ${mode} (${layout.rows.length})`)
    if (mode === 'time') {
      assert.ok(
        layout.ticks.some((t) => /1m|30s|2m/.test(t.label)),
        `time ruler ticks in ${mode}`,
      )
    }

    for (const span of layout.treeList) {
      assert.ok(span.leftPct >= 0 && span.widthPct > 0)
      assert.ok(span.leftPct + span.widthPct <= 100.01)
      if (mode === 'time' && span.parentId) {
        const parent = layout.byId.get(span.parentId)
        assert.ok(parent, `parent for ${span.id}`)
        assert.ok(
          span.leftPct + 0.01 >= parent.leftPct,
          `${span.id} starts before parent ${parent.id} in ${mode}`,
        )
        assert.ok(
          span.leftPct + span.widthPct <= parent.leftPct + parent.widthPct + 0.01,
          `${span.id} ends after parent ${parent.id} in ${mode}`,
        )
      }
    }

    const zoomed = computeFlameLayout(def, mode, 'test-runner')
    assert.equal(zoomed.zoomRoot?.name, 'Test Runner')
    const zoomNames = zoomed.treeList.map((s) => s.name)
    assert.ok(zoomNames.includes('Fixer'))
    assert.ok(!zoomNames.includes('Planner'))
    assert.equal(zoomed.rows[0][0]?.name, 'Test Runner')
  }
})

test('mobile treeList follows depth-first order from orchestrator', async () => {
  const { computeFlameLayout } = await import(layoutModuleUrl)
  const layout = computeFlameLayout(def, 'time')
  assert.equal(layout.treeList[0].name, 'Orchestrator')
  const names = layout.treeList.map((s) => s.name)
  assert.ok(names.includes('Fixer'))
  assert.ok(names.includes('Repro'))
  assert.ok(names.includes('assert.eq'))
})

test('search matching and ancestor chain work cleanly', async () => {
  const { getSpanAncestors, matchesSpanQuery } = await import(layoutModuleUrl)
  const researcherBranch = getSpanAncestors(def, 'researcher-github-file')
  assert.deepEqual(
    researcherBranch.map((s) => s.name),
    ['Orchestrator', 'Researcher', 'gpt-5', 'github.get_file'],
  )

  const toolHits = def.spans.filter((s) => matchesSpanQuery(s, 'shell'))
  assert.ok(toolHits.length >= 4)
})