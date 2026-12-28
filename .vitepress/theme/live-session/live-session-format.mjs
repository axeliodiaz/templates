const formatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'UTC',
})

export function formatClock(ms) {
  if (!ms && ms !== 0) return ''
  const d = typeof ms === 'number' ? new Date(ms) : new Date(String(ms))
  if (Number.isNaN(d.getTime())) return ''
  return formatter.format(d)
}

export function formatDuration(ms) {
  if (!ms || ms < 0) return '0:00'
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function agentName(agents, id) {
  return agents.find((a) => a.id === id)?.name ?? id
}

export function messageLabel(msg, agents) {
  const from = agentName(agents, msg.from)
  const to =
    !msg.to || msg.to === 'all' ? 'everyone' : agentName(agents, msg.to)
  const time = formatClock(msg.at)
  const kind =
    msg.kind === 'handoff'
      ? 'Handoff'
      : msg.kind === 'question'
        ? 'Question for you'
        : 'Message'
  return `${kind} from ${from} to ${to}${time ? `, ${time} UTC` : ''}`
}

export function totalContextTokens(parts) {
  return (parts ?? []).reduce((sum, p) => sum + (p.tokens || 0), 0)
}