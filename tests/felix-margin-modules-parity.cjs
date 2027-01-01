const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const config = fs.readFileSync(path.join(root, '.vitepress/config.mts'), 'utf8')

const MARGIN_COMPONENTS = [
  'agent-activity-log',
  'agent-checkpoints',
  'agent-crew',
  'agent-findings',
  'agent-flame-graph',
  'agent-lanes',
  'agent-ledger',
  'agent-observability',
  'agent-orchestration',
  'agent-queue',
  'agent-recap',
  'agent-router',
  'agent-steering',
  'agent-toasts',
  'ai-answer',
  'analytics',
  'approval-gates',
  'autonomy-dial',
  'calendar',
  'chat-composer',
  'cited-answer',
  'conflict-radar',
  'correos',
  'decision-tree',
  'dependencies',
  'diff-timeline',
  'empty-state',
  'fallback-chain',
  'filter-menu',
  'flow-builder',
  'gauges',
  'hover-card',
  'kpi-board',
  'log-entry',
  'memory-panel',
  'message-actions',
  'messaging',
  'model-picker',
  'node-flow',
  'number-ticker',
  'payment-ticket',
  'plan-vs-actual',
  'pr-lifecycle',
  'progress-tracker',
  'prompt-library',
  'running-now',
  'segmented-control',
  'squash-force-push',
  'thinking-state',
  'toaster-stack',
  'tool-call-cards',
  'usage-meter',
  'workflow-progress',
  'workflow-run-timeline',
  'live-session',
]

for (const slug of MARGIN_COMPONENTS) {
  const felixMd = path.join(root, 'felix', `${slug}.md`)
  assert.ok(fs.existsSync(felixMd), `missing felix/${slug}.md`)
  const md = fs.readFileSync(felixMd, 'utf8')
  const affectUiPort = md.includes('felix-scoped-guide') && md.includes('fx-felix-')
  if (affectUiPort) {
    assert.match(md, new RegExp(`id="fx-felix-${slug.replace(/-/g, '\\-')}"`), `felix/${slug}.md anchor`)
  }
  assert.match(config, new RegExp(`link: '/felix/${slug.replace(/-/g, '\\-')}'`), `config sidebar /felix/${slug}`)
}

assert.ok(
  fs.existsSync(path.join(root, 'felix/squash-force-push/submodules.md')),
  'missing felix/squash-force-push/submodules.md',
)
assert.match(
  config,
  /link: '\/felix\/squash-force-push\/submodules'/,
  'config sidebar /felix/squash-force-push/submodules',
)

assert.match(fs.readFileSync(path.join(root, '.vitepress/theme/index.ts'), 'utf8'), /felix-margin-modules\.css/)
console.log(`felix-margin-modules-parity: OK (${MARGIN_COMPONENTS.length} Margin components mirrored in Felix)`)