/** Fictitious agent model-usage fixtures for the Agent analytics screen. */

function series(length, base, amp, phase) {
  return Array.from({ length }, (_, i) => {
    const t = i / Math.max(length - 1, 1)
    const v = base + Math.sin((t + phase) * Math.PI * 2.2) * amp + Math.cos(t * 7 + phase) * amp * 0.25
    return Math.max(0, Math.round(v))
  })
}

const MODELS = [
  { id: 'sonnet', name: 'Sonnet 5.5', maker: 'Anthropic', color: '#3b82f6', runs: 6200, tokens: 21_400_000, cost: 642, success: 0.962, runDelta: 520, tokenDelta: 1_900_000, lastUsed: '2 mins ago', shareBase: 3_900_000 },
  { id: 'opus', name: 'Opus 5.5', maker: 'Anthropic', color: '#f97316', runs: 1900, tokens: 14_200_000, cost: 1100, success: 0.948, runDelta: 210, tokenDelta: 1_100_000, lastUsed: '4 mins ago', shareBase: 1_400_000 },
  { id: 'gpt', name: 'GPT-6', maker: 'OpenAI', color: '#14b8a6', runs: 2300, tokens: 7_100_000, cost: 213, success: 0.931, runDelta: -140, tokenDelta: -400_000, lastUsed: '13 mins ago', shareBase: 1_100_000 },
  { id: 'gemini', name: 'Gemini 3.8 Pro', maker: 'Google', color: '#a855f7', runs: 1400, tokens: 4_300_000, cost: 99, success: 0.917, runDelta: 90, tokenDelta: 300_000, lastUsed: '21 mins ago', shareBase: 610_500 },
  { id: 'haiku', name: 'Haiku 5.5', maker: 'Anthropic', color: '#ec4899', runs: 410, tokens: 1_000_000, cost: 4.1, success: 0.985, runDelta: 60, tokenDelta: 100_000, lastUsed: '1 hour ago', shareBase: 151_900 },
  { id: 'deepseek', name: 'DeepSeek V4', maker: 'DeepSeek', color: '#2563eb', runs: 120, tokens: 300_000, cost: 0.9, success: 0.875, runDelta: -30, tokenDelta: -100_000, lastUsed: 'Yesterday', shareBase: 42_300 },
]

const RANGE_SCALE = {
  '7d': { days: 7, scale: 1, runs: '12.4k', runDelta: '+8%', success: '94.9%', successDelta: '+1.3%', tokens: '48.3M', tokenDelta: '+2.9M', tokenTotal: '48,300,000' },
  '14d': { days: 14, scale: 1.9, runs: '23.1k', runDelta: '+7%', success: '94.8%', successDelta: '+1.1%', tokens: '91.6M', tokenDelta: '+5.4M', tokenTotal: '91,600,000' },
  '30d': { days: 30, scale: 4.28, runs: '53.1k', runDelta: '+8%', success: '94.9%', successDelta: '+1.3%', tokens: '207M', tokenDelta: '+12.4M', tokenTotal: '206,999,999' },
  custom: { days: 21, scale: 3, runs: '37.1k', runDelta: '+8%', success: '94.9%', successDelta: '+1.3%', tokens: '144.9M', tokenDelta: '+8.7M', tokenTotal: '144,900,000' },
}

const PROJECT_SCALE = {
  'Support Copilot': 1,
  'Research Desk': 0.72,
  'Sales Assistant': 0.48,
}

export const AGENT_PROJECTS = [
  { name: 'Support Copilot', sub: '6 agents · Production' },
  { name: 'Research Desk', sub: '4 agents · Production' },
  { name: 'Sales Assistant', sub: '3 agents · Staging' },
]

export const AGENT_TABS = ['Overview', 'Agents', 'Models', 'Runs', 'Tools']
export const AGENT_PERIODS = [
  { id: '7d', label: 'Last 7d' },
  { id: '14d', label: 'Last 14d' },
  { id: '30d', label: 'Last 30d' },
  { id: 'custom', label: 'Custom' },
]

export const AGENT_NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'agents', label: 'Agents' },
  { id: 'usage', label: 'Model usage' },
  { id: 'runs', label: 'Runs' },
  { id: 'tools', label: 'Tools' },
]

function dayLabels(days, today = new Date('2026-03-09T12:00:00Z')) {
  const labels = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setUTCDate(today.getUTCDate() - i)
    if (i === 0) labels.push('Today')
    else labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }))
  }
  return labels
}

function compactCount(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 1 : 1).replace(/\.0$/, '')}k`
  return String(Math.round(n))
}

function compactTokens(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 1000) return `${Math.round(n / 1000)}k`
  return String(Math.round(n))
}

function money(n) {
  if (n >= 1000) return `$${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return `$${n.toFixed(n < 10 ? 2 : 0)}`
}

function signed(n, kind) {
  const sign = n > 0 ? '+' : n < 0 ? '−' : ''
  const abs = Math.abs(n)
  if (kind === 'tokens') return `${sign}${compactTokens(abs)}`
  return `${sign}${compactCount(abs)}`
}

export function agentDataset(rangeId, projectName) {
  const range = RANGE_SCALE[rangeId] || RANGE_SCALE['7d']
  const projectScale = PROJECT_SCALE[projectName] ?? 1
  const scale = range.scale * projectScale
  const models = MODELS.map((model, index) => {
    const daily = series(range.days, model.shareBase * projectScale, model.shareBase * 0.18 * projectScale, index * 0.17)
    return {
      ...model,
      runsLabel: compactCount(model.runs * scale),
      tokensLabel: compactTokens(model.tokens * scale),
      costLabel: money(model.cost * scale),
      successLabel: `${(model.success * 100).toFixed(1)}%`,
      runDeltaLabel: signed(model.runDelta * Math.max(scale * 0.35, 1), 'runs'),
      tokenDeltaLabel: signed(model.tokenDelta * Math.max(scale * 0.35, 1), 'tokens'),
      daily,
      tokensValue: Math.round(model.tokens * scale),
      share: Math.max(...daily, 1),
    }
  })
  const maxShare = Math.max(...models.map((m) => m.share), 1)
  for (const model of models) model.sharePct = Math.round((model.share / maxShare) * 100)

  const scaleLabel = (text) => {
    if (projectScale === 1) return text
    const n = Number(String(text).replace(/[^0-9.]/g, ''))
    const scaled = n * projectScale
    if (String(text).includes('M')) return `${scaled.toFixed(1).replace(/\.0$/, '')}M`
    if (String(text).includes('k')) return `${scaled.toFixed(1).replace(/\.0$/, '')}k`
    return text
  }

  return {
    rangeId,
    days: range.days,
    labels: dayLabels(range.days),
    runs: scaleLabel(range.runs),
    runDelta: range.runDelta,
    success: range.success,
    successDelta: range.successDelta,
    tokens: scaleLabel(range.tokens),
    tokenDelta: range.tokenDelta,
    tokenTotal: projectScale === 1 ? range.tokenTotal : Math.round(Number(range.tokenTotal.replace(/,/g, '')) * projectScale).toLocaleString('en-US'),
    mostUsed: 'Sonnet 5.5',
    models,
  }
}

export const AGENT_DEFINITION = {
  type: 'agent-analytics',
  workspace: 'Northline',
  user: { name: 'Jordan Hale' },
  project: 'Support Copilot',
  projects: AGENT_PROJECTS,
  defaultRange: '7d',
  defaultTab: 'Models',
}
