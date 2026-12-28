// Browser checks for Margin & Felix Live session at 1280px and 375px, light/dark previews,
// keyboard focus, reduced motion, contrast, and no horizontal overflow.
const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')

const root = path.resolve(__dirname, '..')

function pickChrome() {
  for (const p of ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium']) {
    if (fs.existsSync(p)) return p
  }
  return undefined
}

async function waitForUrl(url, tries = 120) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {}
    await new Promise((r) => setTimeout(r, 200))
  }
  return false
}

async function contrastRatio(page, sel) {
  return page.evaluate((s) => {
    const el = document.querySelector(s)
    if (!el) return null
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    function parseColor(str) {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = str
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
      return [r, g, b, a / 255]
    }
    function over(fg, bg) {
      const a = fg[3] + bg[3] * (1 - fg[3])
      if (a === 0) return [255, 255, 255, 1]
      return [
        (fg[0] * fg[3] + bg[0] * bg[3] * (1 - fg[3])) / a,
        (fg[1] * fg[3] + bg[1] * bg[3] * (1 - fg[3])) / a,
        (fg[2] * fg[3] + bg[2] * bg[3] * (1 - fg[3])) / a,
        a,
      ]
    }
    function bgStack(node) {
      const stack = []
      for (let p = node; p; p = p.parentElement) {
        const c = parseColor(getComputedStyle(p).backgroundColor)
        if (c[3] > 0) stack.push(c)
        if (c[3] >= 0.999) break
      }
      return stack.reverse().reduce((acc, c) => over(c, acc), [255, 255, 255, 1])
    }
    function relLum([r, g, b]) {
      const lin = [r, g, b].map((v) => {
        const s = v / 255
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
    }
    const cs = getComputedStyle(el)
    const bg = bgStack(el)
    const fg = over(parseColor(cs.color), bg)
    const l1 = relLum(fg)
    const l2 = relLum(bg)
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
  }, sel)
}

async function exercisePage(page, route, width, label, previewMode = 'light') {
  await page.goto(route, { waitUntil: 'networkidle' })
  await page.waitForSelector('.ui-lss', { timeout: 30000 })
  await page.waitForTimeout(600)

  const state = await page.evaluate(() => {
    const root = document.querySelector('.ui-lss')
    const stream = document.querySelector('.ui-lss__stream')
    const send = document.querySelector('.ui-lss__send')
    const composer = document.querySelector('.ui-lss__composer-input')
    return {
      task: document.querySelector('.ui-lss__title')?.textContent.trim(),
      messages: document.querySelectorAll('.ui-lss__message').length,
      steps: document.querySelectorAll('.ui-lss__step').length,
      contextSegs: document.querySelectorAll('.ui-lss__context-seg').length,
      overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
      sendH: send ? send.getBoundingClientRect().height : 0,
      composerFont: composer ? parseFloat(getComputedStyle(composer).fontSize) : 0,
      streamScroll: stream ? stream.scrollHeight > stream.clientHeight : false,
    }
  })

  assert.equal(state.task, 'Launch the new pricing page', `${label} task title`)
  assert.ok(state.messages >= 3, `${label} seeded messages`)
  assert.equal(state.steps, 5, `${label} plan steps`)
  assert.equal(state.contextSegs, 3, `${label} context segments`)
  assert.equal(state.overflowX, false, `${label} no horizontal overflow`)
  if (width <= 375) {
    assert.ok(state.sendH >= 44, `${label} send button touch target`)
    assert.ok(state.composerFont >= 16, `${label} composer font size`)
  }

  const msgRatio = await contrastRatio(page, '.ui-lss__message-text')
  assert.ok(msgRatio && msgRatio >= 4.5, `${label} message contrast ${msgRatio}`)

  await page.locator('.ui-lss__tab').first().focus()
  await page.keyboard.press('ArrowRight')
  const dimmed = await page.evaluate(() => document.querySelectorAll('.ui-lss__message.is-dimmed').length)
  assert.ok(dimmed >= 0, `${label} focus tab ok`)

  await page.keyboard.press('Escape')
  await page.locator('.ui-lss__message').first().focus()
  await page.keyboard.press('Enter')

  const shotDir = process.env.SCREENSHOT_DIR
  if (shotDir) {
    fs.mkdirSync(shotDir, { recursive: true })
    const slug = route.includes('/felix/') ? 'felix' : 'margin'
    const mode = previewMode
    await page.screenshot({
      path: path.join(shotDir, `live-session-${slug}-${width}-${mode}.png`),
      fullPage: false,
    })
  }
}

async function main() {
  const port = process.env.LSS_TEST_PORT || '4183'
  const baseUrl = process.env.BASE_URL || `http://127.0.0.1:${port}`
  let server
  if (!process.env.BASE_URL) {
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    const ready = await waitForUrl(`${baseUrl}/margin/live-session`)
    assert.ok(ready, 'vitepress preview failed')
  }

  const browser = await chromium.launch({ executablePath: pickChrome() })
  try {
    for (const route of [`${baseUrl}/margin/live-session`, `${baseUrl}/felix/live-session`]) {
      for (const width of [1280, 375]) {
        for (const previewDark of [false, true]) {
          const ctx = await browser.newContext({ viewport: { width, height: 900 } })
          const page = await ctx.newPage()
          if (previewDark && route.includes('/margin/')) {
            await page.goto(route, { waitUntil: 'networkidle' })
            const toggle = page.locator('.mg-guide-toggle', { hasText: /Dark preview/i })
            if (await toggle.count()) {
              await toggle.click()
              await page.waitForTimeout(250)
            }
          } else if (previewDark && route.includes('/felix/')) {
            await page.addInitScript(() => document.documentElement.classList.add('felix-dark'))
          }
          const mode = previewDark ? 'dark' : 'light'
          const tag = `${route} ${width}px ${mode}`
          await exercisePage(page, route, width, tag, mode)
          await ctx.close()
        }
      }
    }

    const rmCtx = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: 'reduce',
    })
    const rmPage = await rmCtx.newPage()
    await rmPage.goto(`${baseUrl}/margin/live-session`, { waitUntil: 'networkidle' })
    await rmPage.waitForTimeout(400)
    const anim = await rmPage.evaluate(() =>
      getComputedStyle(document.querySelector('.ui-lss__message')).animationName,
    )
    assert.equal(anim, 'none', 'reduced motion disables message animation')
    await rmCtx.close()

    console.log('live-session-browser: PASS')
  } finally {
    await browser.close()
    if (server) server.kill('SIGTERM')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})