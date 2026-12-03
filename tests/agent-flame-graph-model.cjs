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

test('flame-graph.json matches prototype run metadata and hierarchy', () => {
  assert.equal(def.type, 'flame-graph')
  assert.equal(def.run.title, 'Ship v2.4')
  assert.equal(def.run.statusLabel, 'Live')
  assert.equal(def.run.durationSummary, '1m 34s')
  assert.equal(def.run.tokensSummary, '137.1K tokens')
  assert.equal(def.run.costSummary, '$2.50')
  assert.equal(def.spans.length, 10)

  const byId = new Map(def.spans.map((s) => [s.id, s]))
  assert.equal(byId.get('orchestrator').durationSec, 32.4)
  assert.equal(byId.get('orchestrator').selfSec, 4.1)
  assert.equal(byId.get('orchestrator').selfPct, 13)
  assert.equal(byId.get('orchestrator').tokens, 41200)
  assert.equal(byId.get('orchestrator').cost, 0.74)

  // Verify parent nesting relationships
  assert.equal(byId.get('claude-opus-4-5').parentId, 'planner')
  assert.equal(byId.get('gemini-2-5-pro').parentId, 'researcher')
  assert.equal(byId.get('github-get-file').parentId, 'gemini-2-5-pro')
  assert.equal(byId.get('notion-fetch-page').parentId, 'gemini-2-5-pro')
  assert.equal(byId.get('gpt-5').parentId, 'coder')
  assert.equal(byId.get('test-runner').parentId, 'orchestrator')
})

test('computeFlameLayout keeps every child within its parent bounds across all modes', async () => {
  const { computeFlameLayout } = await import(layoutModuleUrl)

  for (const mode of ['time', 'tokens', 'cost']) {
    const layout = computeFlameLayout(def, mode)
    assert.equal(layout.rows.length, 4)
    assert.equal(layout.treeList.length, 10)
    assert.ok(layout.playheadPct > 60 && layout.playheadPct < 75, `playhead leaves right gutter in ${mode}`)

    for (const span of layout.treeList) {
      assert.ok(span.leftPct >= 0 && span.widthPct > 0)
      assert.ok(span.leftPct + span.widthPct <= 100.01)
      if (span.parentId) {
        const parent = layout.byId.get(span.parentId)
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
  }
})

test('mobile treeList follows exact depth-first order from prototype', async () => {
  const { computeFlameLayout } = await import(layoutModuleUrl)
  const layout = computeFlameLayout(def, 'time')
  assert.deepEqual(
    layout.treeList.map((s) => s.name),
    [
      'Orchestrator',
      'Planner',
      'claude-opus-4.5',
      'Researcher',
      'gemini-2.5-pro',
      'github.get_file',
      'notion.fetch_page',
      'Coder',
      'gpt-5',
      'Test Runner',
    ],
  )
})

test('search matching and ancestor chain work cleanly', async () => {
  const { getSpanAncestors, matchesSpanQuery } = await import(layoutModuleUrl)
  const chain = getSpanAncestors(def, 'github-get-file')
  assert.deepEqual(
    chain.map((s) => s.name),
    ['Orchestrator', 'Researcher', 'gemini-2.5-pro', 'github.get_file'],
  )

  const toolHits = def.spans.filter((s) => matchesSpanQuery(s, 'tool'))
  assert.deepEqual(
    toolHits.map((s) => s.name),
    ['github.get_file', 'notion.fetch_page'],
  )
})
