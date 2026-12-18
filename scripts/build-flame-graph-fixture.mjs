#!/usr/bin/env node
/**
 * Builds flame-graph.json — synthetic Ship v2.4 run aligned with affectUI Agent Flame Graph demo density.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const outPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../.vitepress/theme/agent-flame-graph/flame-graph.json',
)

const RUN_SEC = 124

/** @type {import('../.vitepress/theme/agent-flame-graph/flame-graph-layout.mjs')} */
const spans = []

function add({
  id,
  parentId,
  name,
  kind,
  status = 'complete',
  startSec,
  durationSec,
  selfSec,
  tokens,
  cost,
}) {
  const parent = parentId ? spans.find((s) => s.id === parentId) : null
  const depth = parent ? parent.depth + 1 : 0
  const self = selfSec ?? durationSec
  const selfPct = durationSec > 0 ? Math.round((self / durationSec) * 100) : 100
  spans.push({
    id,
    parentId,
    name,
    kind,
    status,
    depth,
    startSec,
    durationSec,
    selfSec: self,
    selfPct,
    tokens,
    cost,
  })
}

// Level 0
add({
  id: 'orchestrator',
  parentId: null,
  name: 'Orchestrator',
  kind: 'agent',
  status: 'running',
  startSec: 0,
  durationSec: RUN_SEC,
  selfSec: 9.2,
  tokens: 48200,
  cost: 0.86,
})

add({
  id: 'planner',
  parentId: 'orchestrator',
  name: 'Planner',
  kind: 'agent',
  startSec: 0,
  durationSec: 18,
  selfSec: 6.4,
  tokens: 22400,
  cost: 0.38,
})
add({
  id: 'planner-claude',
  parentId: 'planner',
  name: 'claude-sonnet-4.5',
  kind: 'model',
  startSec: 1.2,
  durationSec: 6.8,
  tokens: 9800,
  cost: 0.17,
})
add({
  id: 'planner-notion',
  parentId: 'planner-claude',
  name: 'notion.fetch_page',
  kind: 'tool',
  startSec: 2.0,
  durationSec: 1.6,
  tokens: 2200,
  cost: 0.03,
})
add({
  id: 'planner-linear',
  parentId: 'planner-claude',
  name: 'linear.list_issues',
  kind: 'tool',
  startSec: 4.2,
  durationSec: 1.4,
  tokens: 1800,
  cost: 0.02,
})
add({
  id: 'planner-claude-2',
  parentId: 'planner',
  name: 'claude-sonnet-4.5',
  kind: 'model',
  startSec: 8.4,
  durationSec: 9.2,
  tokens: 10800,
  cost: 0.18,
})
add({
  id: 'planner-linear-2',
  parentId: 'planner-claude-2',
  name: 'linear.update_issue',
  kind: 'tool',
  startSec: 10.1,
  durationSec: 1.6,
  tokens: 2100,
  cost: 0.03,
})

add({
  id: 'researcher',
  parentId: 'orchestrator',
  name: 'Researcher',
  kind: 'agent',
  startSec: 18,
  durationSec: 30,
  selfSec: 11.5,
  tokens: 38600,
  cost: 0.68,
})
add({
  id: 'researcher-github-search',
  parentId: 'researcher',
  name: 'github.search_code',
  kind: 'tool',
  startSec: 19.2,
  durationSec: 3.5,
  tokens: 4200,
  cost: 0.06,
})
add({
  id: 'researcher-gpt5',
  parentId: 'researcher',
  name: 'gpt-5',
  kind: 'model',
  startSec: 23.8,
  durationSec: 7.2,
  tokens: 11200,
  cost: 0.19,
})
add({
  id: 'researcher-github-file',
  parentId: 'researcher-gpt5',
  name: 'github.get_file',
  kind: 'tool',
  startSec: 25.0,
  durationSec: 1.1,
  tokens: 1400,
  cost: 0.02,
})
add({
  id: 'researcher-gemini',
  parentId: 'researcher',
  name: 'gemini-2.5-pro',
  kind: 'model',
  startSec: 32.0,
  durationSec: 6.4,
  tokens: 9800,
  cost: 0.16,
})
add({
  id: 'researcher-notion-fetch',
  parentId: 'researcher-gemini',
  name: 'notion.fetch_page',
  kind: 'tool',
  startSec: 33.2,
  durationSec: 1.4,
  tokens: 1600,
  cost: 0.02,
})

add({
  id: 'coder',
  parentId: 'orchestrator',
  name: 'Coder',
  kind: 'agent',
  startSec: 48,
  durationSec: 71,
  selfSec: 14.2,
  tokens: 52400,
  cost: 0.94,
})
add({
  id: 'coder-claude',
  parentId: 'coder',
  name: 'claude-sonnet-4.5',
  kind: 'model',
  startSec: 49.5,
  durationSec: 11,
  tokens: 18400,
  cost: 0.32,
})
add({
  id: 'coder-github-update',
  parentId: 'coder-claude',
  name: 'github.update_file',
  kind: 'tool',
  startSec: 52.0,
  durationSec: 2.0,
  tokens: 2800,
  cost: 0.04,
})
add({
  id: 'coder-shell',
  parentId: 'coder',
  name: 'shell.run',
  kind: 'tool',
  startSec: 62.0,
  durationSec: 6.4,
  tokens: 5200,
  cost: 0.08,
})
add({
  id: 'coder-github-branch',
  parentId: 'coder',
  name: 'github.create_branch',
  kind: 'tool',
  startSec: 70.0,
  durationSec: 1.2,
  tokens: 900,
  cost: 0.02,
})

add({
  id: 'test-runner',
  parentId: 'orchestrator',
  name: 'Test Runner',
  kind: 'agent',
  status: 'running',
  startSec: 84,
  durationSec: 40,
  selfSec: 5.6,
  tokens: 30200,
  cost: 0.54,
})
add({
  id: 'test-shell',
  parentId: 'test-runner',
  name: 'shell.run',
  kind: 'tool',
  startSec: 85.0,
  durationSec: 7.0,
  tokens: 4800,
  cost: 0.07,
})
add({
  id: 'fixer',
  parentId: 'test-runner',
  name: 'Fixer',
  kind: 'agent',
  startSec: 92.5,
  durationSec: 12,
  selfSec: 3.2,
  tokens: 8600,
  cost: 0.15,
})
add({
  id: 'repro',
  parentId: 'test-runner',
  name: 'Repro',
  kind: 'agent',
  startSec: 96.0,
  durationSec: 13,
  selfSec: 2.8,
  tokens: 7800,
  cost: 0.14,
})
add({
  id: 'repro-haiku',
  parentId: 'repro',
  name: 'claude-haiku-4.5',
  kind: 'model',
  startSec: 96.6,
  durationSec: 3.8,
  tokens: 4200,
  cost: 0.06,
})
add({
  id: 'repro-shell',
  parentId: 'repro-haiku',
  name: 'shell.run',
  kind: 'tool',
  startSec: 97.2,
  durationSec: 2.8,
  tokens: 1800,
  cost: 0.02,
})
add({
  id: 'bisect',
  parentId: 'repro',
  name: 'Bisect',
  kind: 'agent',
  startSec: 100.0,
  durationSec: 8.4,
  selfSec: 2.1,
  tokens: 5400,
  cost: 0.09,
})
add({
  id: 'bisect-haiku',
  parentId: 'bisect',
  name: 'claude-haiku-4.5',
  kind: 'model',
  startSec: 100.6,
  durationSec: 3.0,
  tokens: 3200,
  cost: 0.05,
})
add({
  id: 'bisect-shell',
  parentId: 'bisect-haiku',
  name: 'shell.run',
  kind: 'tool',
  startSec: 101.2,
  durationSec: 1.8,
  tokens: 1100,
  cost: 0.02,
})
add({
  id: 'shard-1',
  parentId: 'bisect',
  name: 'Shard 1',
  kind: 'agent',
  startSec: 104.5,
  durationSec: 3.1,
  tokens: 2400,
  cost: 0.04,
})
add({
  id: 'shard-1-haiku',
  parentId: 'shard-1',
  name: 'claude-haiku-4.5',
  kind: 'model',
  startSec: 104.8,
  durationSec: 2.8,
  tokens: 2100,
  cost: 0.03,
})
add({
  id: 'shard-1-shell',
  parentId: 'shard-1-haiku',
  name: 'shell.run',
  kind: 'tool',
  startSec: 105.1,
  durationSec: 2.0,
  tokens: 900,
  cost: 0.01,
})
add({
  id: 'shard-1-log',
  parentId: 'shard-1-shell',
  name: 'log.append',
  kind: 'tool',
  startSec: 105.4,
  durationSec: 0.35,
  tokens: 120,
  cost: 0,
})
add({
  id: 'shard-2',
  parentId: 'bisect',
  name: 'Shard 2',
  kind: 'agent',
  startSec: 107.6,
  durationSec: 0.8,
  tokens: 800,
  cost: 0.01,
})
add({
  id: 'shard-2-haiku',
  parentId: 'shard-2',
  name: 'claude-haiku-4.5',
  kind: 'model',
  startSec: 107.7,
  durationSec: 0.7,
  tokens: 700,
  cost: 0.01,
})
add({
  id: 'shard-2-shell',
  parentId: 'shard-2-haiku',
  name: 'shell.run',
  kind: 'tool',
  startSec: 107.8,
  durationSec: 0.2,
  tokens: 200,
  cost: 0,
})

add({
  id: 'assertion-failure',
  parentId: 'test-runner',
  name: 'assert.eq',
  kind: 'tool',
  status: 'error',
  startSec: 110.5,
  durationSec: 2.4,
  tokens: 600,
  cost: 0.01,
})

const tokenSum = spans.reduce((n, s) => n + s.tokens, 0)
const costSum = spans.reduce((n, s) => n + s.cost, 0)

const def = {
  type: 'flame-graph',
  run: {
    id: 'ship-v2-4',
    title: 'Ship v2.4',
    status: 'live',
    statusLabel: 'Live',
    durationSummary: '2m 04s',
    tokensSummary: '169.4K tokens',
    costSummary: '$3.10',
    axis: {
      time: {
        max: RUN_SEC,
        ticks: [0, 30, 60, 90, RUN_SEC],
        playhead: RUN_SEC,
      },
      tokens: {
        max: 55000,
        ticks: [0, 14000, 28000, 41000, 55000],
        playhead: 48200,
      },
      cost: {
        max: 0.95,
        ticks: [0, 0.24, 0.47, 0.71, 0.95],
        playhead: 0.86,
      },
    },
    defaultSelectedId: 'orchestrator',
    defaultBreadcrumbIds: [],
  },
  spans,
}

// Sanity: token/cost totals for header are illustrative (not sum of leaves)
console.error(`Spans: ${spans.length}, leaf token sum: ${tokenSum}, cost sum: ${costSum.toFixed(2)}`)

fs.writeFileSync(outPath, `${JSON.stringify(def, null, 2)}\n`)
console.error(`Wrote ${outPath}`)