/** SVG helpers for analytics screen charts. Pure functions — safe during SSR. */

export function extent(values) {
  const nums = values.filter((n) => Number.isFinite(n))
  if (!nums.length) return { min: 0, max: 1 }
  const min = Math.min(...nums)
  const max = Math.max(...nums)
  return { min, max: max === min ? min + 1 : max }
}

export function pointAt(index, count, value, min, max, width, height, padX = 8, padY = 10) {
  const x = padX + (count <= 1 ? 0 : (index * (width - padX * 2)) / (count - 1))
  const y = height - padY - ((value - min) / (max - min || 1)) * (height - padY * 2)
  return { x, y }
}

export function linePath(values, width, height, min, max) {
  return values
    .map((value, index) => {
      const { x, y } = pointAt(index, values.length, value, min, max, width, height)
      return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
}

export function areaPath(values, width, height, min, max) {
  if (!values.length) return ''
  const line = linePath(values, width, height, min, max)
  const last = pointAt(values.length - 1, values.length, values[values.length - 1], min, max, width, height)
  const first = pointAt(0, values.length, values[0], min, max, width, height)
  return `${line} L${last.x.toFixed(1)} ${(height - 10).toFixed(1)} L${first.x.toFixed(1)} ${(height - 10).toFixed(1)} Z`
}

export function sparkBars(values, width = 72, height = 28) {
  const max = Math.max(...values, 1)
  const gap = 2
  const barW = Math.max(2, (width - gap * (values.length - 1)) / values.length)
  return values.map((value, index) => {
    const h = Math.max(2, (value / max) * height)
    return {
      x: index * (barW + gap),
      y: height - h,
      w: barW,
      h,
    }
  })
}

export function sparkLine(values, width = 64, height = 22) {
  const { min, max } = extent(values)
  return linePath(values, width, height, min, max)
}

export function formatCompact(n) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')}M`
  if (abs >= 1000) return `${(n / 1000).toFixed(abs >= 10000 ? 0 : 1).replace(/\.0$/, '')}k`
  return String(Math.round(n))
}

export function formatMoney(n) {
  const sign = n < 0 ? '−' : ''
  const abs = Math.abs(n)
  if (abs >= 1000) return `${sign}$${formatCompact(abs)}`
  return `${sign}$${abs.toLocaleString('en-US')}`
}

export function formatMoneyFull(n) {
  const sign = n < 0 ? '−' : ''
  return `${sign}$${Math.abs(n).toLocaleString('en-US')}`
}
