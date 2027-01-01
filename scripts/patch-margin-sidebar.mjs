#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MARGIN_BS6_IA } from './margin-bs6-ia.mjs'
import { MARGIN_STUDIO_EXAMPLES } from './margin-demos-manifest.mjs'
import { execFileSync } from 'node:child_process'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const configPath = path.join(root, '.vitepress/config.mts')
let config = fs.readFileSync(configPath, 'utf8')

function sectionBlock(key, block) {
  const area = key === 'gettingStarted' ? 'getting-started' : key
  const items = block.pages.map(([slug, title, isIndex]) => {
    const linkSlug = isIndex ? (slug === 'introduction' ? '' : slug) : slug
    const link =
      linkSlug === ''
        ? `/margin/${area}/`
        : isIndex && slug !== 'introduction'
          ? `/margin/${area}/`
          : `/margin/${area}/${linkSlug}`
    return `          { text: '${title.replace(/'/g, "\\'")}', link: '${link}' },`
  })
  return `        { text: '${block.title}', collapsed: true, link: '${block.link}', items: [\n${items.join('\n')}\n        ]},`
}

const bsBlocks = Object.entries(MARGIN_BS6_IA).map(([k, b]) => sectionBlock(k, b))

// ROB-37: Examples subgroup is listed A-Z by title (locale-aware, case-insensitive).
const exampleItems = [...MARGIN_STUDIO_EXAMPLES]
  .sort((a, b) => new Intl.Collator('en', { sensitivity: 'accent', numeric: true }).compare(a.title, b.title))
  .map(
  (d) => `              { text: '${d.title.replace(/'/g, "\\'")}', link: '/margin/examples/${d.slug}' },`,
).join('\n')

const marginSidebar = `      '/margin': [
        { text: 'Margin', items: [{ text: 'Overview', link: '/margin' }, { text: 'Analytics', link: '/margin/analytics' }] },
${bsBlocks.join('\n')}
        { text: 'Patterns', collapsed: true, link: '/margin/patterns/', items: [
          { text: 'Overview', link: '/margin/patterns/' },
          { text: 'KPI', link: '/margin/patterns/kpi' },
          { text: 'Waterfall', link: '/margin/patterns/waterfall' },
          { text: 'Profit bridge', link: '/margin/patterns/profit-bridge' },
          { text: 'Swarm plot', link: '/margin/patterns/swarm' },
          { text: 'Heatmap', link: '/margin/patterns/heatmap' },
          { text: 'Week bars', link: '/margin/patterns/week-bars' },
          { text: 'Forecast', link: '/margin/patterns/forecast' },
          { text: 'Insight card', link: '/margin/patterns/insight' },
        ]},
        { text: 'Modules', collapsed: true, link: '/margin/modules/', items: [
          { text: 'Overview', link: '/margin/modules/' },
          { text: 'Sidebar', link: '/margin/modules/sidebar' },
          { text: 'Top bar', link: '/margin/modules/topbar' },
          { text: 'Tables', link: '/margin/modules/tables' },
          { text: 'Dialog', link: '/margin/modules/dialog' },
          { text: 'Empty and loading', link: '/margin/modules/empty-loading' },
          { text: 'FAQ', link: '/margin/modules/faq' },
          { text: 'Avatars', link: '/margin/modules/avatars' },
        ]},
        { text: 'Components & Examples', items: [
          { text: 'Components', items: [
              { text: 'Agent Activity Log', link: '/margin/agent-activity-log' },
              { text: 'Agent checkpoints', link: '/margin/agent-checkpoints' },
              { text: 'Agent crew', link: '/margin/agent-crew' },
              { text: 'Agent findings', link: '/margin/agent-findings' },
              { text: 'Agent Flame Graph', link: '/margin/agent-flame-graph' },
              { text: 'Agent lanes', link: '/margin/agent-lanes' },
              { text: 'Agent ledger', link: '/margin/agent-ledger' },
              { text: 'Agent observability', link: '/margin/agent-observability' },
              { text: 'Agent orchestration', link: '/margin/agent-orchestration' },
              { text: 'Agent queue', link: '/margin/agent-queue' },
              { text: 'Agent recap', link: '/margin/agent-recap' },
              { text: 'Agent Router', link: '/margin/agent-router' },
              { text: 'Agent steering', link: '/margin/agent-steering' },
              { text: 'Agent toasts', link: '/margin/agent-toasts' },
              { text: 'AI answer', link: '/margin/ai-answer' },
              { text: 'Approval gates', link: '/margin/approval-gates' },
              { text: 'Autonomy dial', link: '/margin/autonomy-dial' },
              { text: 'Calendar', link: '/margin/calendar' },
              { text: 'Chat composer', link: '/margin/chat-composer' },
              { text: 'Cited answer', link: '/margin/cited-answer' },
              { text: 'Conflict radar', link: '/margin/conflict-radar' },
              { text: 'Decision tree', link: '/margin/decision-tree' },
              { text: 'Dependency graph', link: '/margin/dependencies' },
              { text: 'Diff timeline', link: '/margin/diff-timeline' },
              { text: 'Empty state', link: '/margin/empty-state' },
              { text: 'Fallback chain', link: '/margin/fallback-chain' },
              { text: 'Filter menu', link: '/margin/filter-menu' },
              { text: 'Flow builder', link: '/margin/flow-builder' },
              { text: 'Gauges', link: '/margin/gauges' },
              { text: 'Hover card', link: '/margin/hover-card' },
              { text: 'KPI board', link: '/margin/kpi-board' },
              { text: 'Live session', link: '/margin/live-session' },
              { text: 'Log an entry', link: '/margin/log-entry' },
              { text: 'Memory panel', link: '/margin/memory-panel' },
              { text: 'Message actions', link: '/margin/message-actions' },
              { text: 'Messaging', link: '/margin/messaging' },
              { text: 'Model picker', link: '/margin/model-picker' },
              { text: 'Node flow builder', link: '/margin/node-flow' },
              { text: 'Number ticker', link: '/margin/number-ticker' },
              { text: 'Payment ticket', link: '/margin/payment-ticket' },
              { text: 'Plan vs actual', link: '/margin/plan-vs-actual' },
              { text: 'PR lifecycle', link: '/margin/pr-lifecycle' },
              { text: 'Progress tracker', link: '/margin/progress-tracker' },
              { text: 'Prompt library', link: '/margin/prompt-library' },
              { text: 'Running now', link: '/margin/running-now' },
              { text: 'Segmented control', link: '/margin/segmented-control' },
              { text: 'Squash → force push', link: '/margin/squash-force-push' },
              { text: 'Squash sub-modules', link: '/margin/squash-force-push/submodules' },
              { text: 'Thinking state', link: '/margin/thinking-state' },
              { text: 'Toaster stack', link: '/margin/toaster-stack' },
              { text: 'Tool call cards', link: '/margin/tool-call-cards' },
              { text: 'Transactional emails', link: '/margin/correos' },
              { text: 'Usage meter', link: '/margin/usage-meter' },
              { text: 'Workflow progress', link: '/margin/workflow-progress' },
              { text: 'Workflow run timeline', link: '/margin/workflow-run-timeline' },
          ]},
          { text: 'Examples', collapsed: true, link: '/margin/examples/', items: [
              { text: 'Overview', link: '/margin/examples/' },
${exampleItems}
          ]},
        ]},
      ],`

const startMark = "      '/margin': ["
const endMark = "      '/evertrue':"
const start = config.indexOf(startMark)
const end = config.indexOf(endMark, start)
if (start === -1 || end === -1) {
  console.error('Could not locate /margin sidebar block in config.mts')
  process.exit(1)
}
config = `${config.slice(0, start)}${marginSidebar}\n${config.slice(end)}`
fs.writeFileSync(configPath, config)
console.log('Patched margin sidebar in config.mts (Components & Examples at end)')
// ROB-37: keep the Components subgroup A-Z after regenerating the sidebar.
execFileSync(process.execPath, [path.join(root, 'scripts/sort-margin-sidebar-groups.mjs')], { stdio: 'inherit' })
