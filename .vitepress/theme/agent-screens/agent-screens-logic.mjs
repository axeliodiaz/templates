/** Shared helpers for Agents, Agent Tasks, and Agent Skills screens. SSR-safe. */

export function hashId(id) {
  let h = 2166136261
  const s = String(id ?? '')
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** 4×4 pixel mark from a seed string. */
export function pixelMarkCells(seed) {
  const h = hashId(seed)
  return Array.from({ length: 16 }, (_, i) => Boolean((h >> (i % 24)) & 1) || i % 5 === 0)
}

export function statusCounts(agents) {
  const counts = { working: 0, idle: 0, paused: 0 }
  for (const agent of agents || []) {
    if (counts[agent.status] != null) counts[agent.status] += 1
  }
  return counts
}

export function statusSummary(agents) {
  const c = statusCounts(agents)
  return `${c.working} working, ${c.idle} idle, ${c.paused} paused`
}

export function stepProgress(steps) {
  const list = Array.isArray(steps) ? steps : []
  const done = list.filter((s) => s.done).length
  return { done, total: list.length, label: list.length ? `${done}/${list.length}` : '0/0' }
}

export function needsCount(task) {
  if (Array.isArray(task?.asks) && task.asks.length) return task.asks.length
  return Number(task?.needs) || 0
}

export function relativeTime(updatedAt, now = Date.now()) {
  const delta = Math.max(0, now - Number(updatedAt || now))
  const min = Math.round(delta / 60000)
  if (min < 1) return 'now'
  if (min < 60) return `${min}m`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr}h`
  const day = Math.round(hr / 24)
  return `${day}d`
}

export function groupTasks(tasks, projects) {
  const order = Array.isArray(projects) && projects.length
    ? projects
    : [...new Set((tasks || []).map((t) => t.project))]
  return order
    .map((project) => ({
      project,
      tasks: (tasks || []).filter((t) => t.project === project),
    }))
    .filter((g) => g.tasks.length)
}

export function filterAgents(agents, tab) {
  if (!tab || tab === 'all') return agents || []
  return (agents || []).filter((a) => a.status === tab)
}

export function filterSkills(skills, { category = 'All', query = '', installed } = {}) {
  const q = String(query || '').trim().toLowerCase()
  return (skills || []).filter((skill) => {
    if (installed === true && !skill.installed) return false
    if (installed === false && skill.installed) return false
    if (category && category !== 'All' && skill.category !== category) return false
    if (!q) return true
    const hay = `${skill.name} ${skill.description} ${skill.category} ${skill.author || ''}`.toLowerCase()
    return hay.includes(q)
  })
}

export function skillCategories(skills) {
  return ['All', ...new Set((skills || []).map((s) => s.category).filter(Boolean))]
}

export function formatCost(value) {
  const n = Number(value) || 0
  return `€${n % 1 === 0 ? n.toFixed(0) : n.toFixed(2)}`
}

export function agentAccessibleName(agent) {
  const doing = agent.status === 'working' && agent.doing
    ? agent.doing
    : agent.status === 'idle'
      ? 'Idle'
      : agent.status === 'paused'
        ? 'Paused'
        : agent.status
  return `${agent.name}, ${agent.role}. ${doing}`
}

export function taskAccessibleName(task, now = Date.now()) {
  const progress = stepProgress(task.steps)
  const needs = needsCount(task)
  const arts = Array.isArray(task.artifacts) ? task.artifacts.length : 0
  const bits = [
    task.title,
    task.statusText || task.status || '',
    needs ? 'Needs you' : '',
    `${progress.done} of ${progress.total} steps`,
    `${arts} artifacts`,
    `updated ${relativeTime(task.updatedAt, now)} ago`,
  ]
  return bits.filter(Boolean).join(', ')
}

export function skillAccessibleName(skill) {
  const source = skill.source === 'yours' ? 'Yours' : skill.source === 'community' ? skill.author || 'Community' : 'Built-in'
  const uses = skill.installed ? `${skill.uses || 0} times this week` : `${skill.installs || '0'} use it`
  const off = skill.installed && skill.enabled === false ? ', Off' : ''
  return `${skill.name}: ${skill.description}. ${source}, ${uses}${off}`
}

export function draftSkillFromPrompt(prompt) {
  const text = String(prompt || '').trim()
  const name = text.split(/[.!?]/)[0].slice(0, 32) || 'New skill'
  return {
    id: `skill-${hashId(text || 'new').toString(16)}`,
    name: name.replace(/^\w/, (c) => c.toUpperCase()),
    description: text || 'A skill drafted from your description.',
    category: 'Writing',
    source: 'yours',
    version: '1.0',
    installed: true,
    enabled: true,
    uses: 0,
    daily: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    triggers: [text || 'When I ask for this'],
    steps: ['Read the request', 'Apply the skill', 'Return a short result'],
    needs: ['Workspace files'],
    usedIn: [],
  }
}

export function parseSkillMarkdown(raw) {
  const text = String(raw || '')
  const name = (text.match(/^#\s+(.+)$/m) || [])[1] || 'Uploaded skill'
  const description = (text.match(/^#\s+.+\n+([^#\n].+)$/m) || [])[1] || 'Imported from SKILL.md'
  return draftSkillFromPrompt(`${name}. ${description}`)
}
