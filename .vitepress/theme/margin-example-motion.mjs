import { animate, stagger } from 'motion'
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

export const EASE_OUT = [0.16, 1, 0.3, 1]
export const EASE_OUT_CUBIC = [0.33, 1, 0.68, 1]
export const reducedNow = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const ENTRANCE_SEL = [
  '[class*="__row"]',
  '[class*="__card"]',
  '[class*="__example"]',
  '[class*="__lane"]',
  '[class*="__step"]',
  'article.mg-sc__example',
  '.orch-events li',
  '.orch-trace-row',
  '.mg-fg__bar',
  '.mg-fg__mobile-row',
].join(',')

const METER_FILL_SEL = '[class*="__track"] > span, .orch-bar'

function stopAll(set) {
  set.forEach((control) => control.stop())
  set.clear()
}

function animateMeters(root, controls) {
  if (reducedNow()) return
  root.querySelectorAll(METER_FILL_SEL).forEach((bar) => {
    const parent = bar.parentElement
    if (!parent) return
    const parentW = parent.getBoundingClientRect().width
    if (!parentW) return
    const pct = Math.min(100, (bar.getBoundingClientRect().width / parentW) * 100)
    if (pct <= 0) return
    const end = `${pct}%`
    bar.style.width = '0%'
    const control = animate(bar, { width: ['0%', end] }, {
      duration: 0.38,
      ease: [...EASE_OUT],
    })
    controls.add(control)
    control.finished.finally(() => controls.delete(control))
  })
  root.querySelectorAll('progress').forEach((el) => {
    const value = el.value
    if (!value) return
    el.value = 0
    const control = animate(0, value, {
      duration: 0.42,
      ease: [...EASE_OUT_CUBIC],
      onUpdate: (v) => { el.value = v },
    })
    controls.add(control)
    control.finished.finally(() => controls.delete(control))
  })
}

function animateEntrance(root, controls) {
  if (reducedNow()) return
  const sections = [
    ...root.querySelectorAll(
      'section[class^="mg-"], .orch, .crew, .ticket, .toast-rail, .atoast, .margin-mail, .mg-sq-state-gallery',
    ),
  ]
  const rows = [...root.querySelectorAll(ENTRANCE_SEL)].filter(
    (el) => !sections.some((s) => s === el),
  )
  const targets = [...new Set([...sections, ...rows])].filter(
    (el) => el.offsetParent !== null && !el.closest('[hidden],[aria-hidden=true]'),
  )
  if (!targets.length) return
  targets.forEach((el) => { el.style.willChange = 'transform, opacity' })
  const control = animate(
    targets,
    { opacity: [0, 1], y: [8, 0] },
    { duration: 0.32, ease: [...EASE_OUT], delay: stagger(0.03, { startDelay: 0.04 }) },
  )
  controls.add(control)
  control.finished.finally(() => {
    controls.delete(control)
    targets.forEach((el) => { el.style.willChange = ''; el.style.transform = ''; el.style.opacity = '' })
  })
}

function pulseBadge(el, controls) {
  if (reducedNow()) return
  const control = animate(el, { scale: [1, 1.04, 1] }, { duration: 0.28, ease: [...EASE_OUT] })
  controls.add(control)
  control.finished.finally(() => controls.delete(control))
}

export function mountMarginExampleMotion(root) {
  const controls = new Set()
  if (!root || typeof root.querySelectorAll !== 'function' || reducedNow()) return () => stopAll(controls)

  const badgeObserver = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes' && record.attributeName === 'data-state' && record.target instanceof HTMLElement) {
        pulseBadge(record.target, controls)
      }
    }
  })

  root.querySelectorAll('[class*="__badge"][data-state]').forEach((el) => {
    badgeObserver.observe(el, { attributes: true, attributeFilter: ['data-state'] })
  })

  const mo = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return
        node.querySelectorAll('[class*="__badge"][data-state]').forEach((el) => {
          badgeObserver.observe(el, { attributes: true, attributeFilter: ['data-state'] })
        })
        if (node.matches?.(ENTRANCE_SEL)) animateEntrance(node, controls)
      })
    }
  })
  mo.observe(root, { childList: true, subtree: true })

  requestAnimationFrame(() => {
    animateEntrance(root, controls)
    animateMeters(root, controls)
  })

  return () => {
    mo.disconnect()
    badgeObserver.disconnect()
    stopAll(controls)
  }
}

export function useMgTweenedNumber(source, format = (n) => String(Math.round(n)), duration = 0.32) {
  const display = ref(format(source.value))
  let control

  watch(source, (to, from) => {
    control?.stop()
    if (reducedNow() || from === undefined || to === from) {
      display.value = format(to)
      return
    }
    control = animate(from, to, {
      duration,
      ease: [...EASE_OUT_CUBIC],
      onUpdate: (v) => { display.value = format(v) },
    })
  }, { immediate: true })

  onUnmounted(() => control?.stop())

  return display
}

export function useMarginExampleMotion(rootRef) {
  if (typeof document === 'undefined') return { replay: () => {} }
  let cleanup

  const run = () => {
    cleanup?.()
    const el = rootRef.value
    cleanup = el instanceof HTMLElement ? mountMarginExampleMotion(el) : undefined
  }

  onMounted(() => { void nextTick(run) })
  onUnmounted(() => cleanup?.())

  return { replay: run }
}

export function tweenNumber(el, from, to, format, duration = 0.7) {
  if (reducedNow() || from === to) { el.textContent = format(to); return }
  return animate(from, to, { duration, ease: [...EASE_OUT_CUBIC], onUpdate: (value) => { el.textContent = format(Math.round(value)) } })
}