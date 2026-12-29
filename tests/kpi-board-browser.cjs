// Browser verification for Margin KPI Board (/margin/kpi-board):
// 1280px & 375px, light & dark previews under OS light & OS dark,
// range/segment comboboxes, chart keyboard scrubbing, container stacking,
// WCAG AA contrast >= 4.5:1, 44px mobile touch targets, and reduced motion.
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

async function waitForUrl(url, tries = 80) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {}
    await new Promise((r) => setTimeout(r, 150))
  }
  return false
}

async function inspectSelectors(page, selectors) {
  return page.evaluate((sels) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })

    function parseColor(str) {
      if (!str || str === 'transparent') return [0, 0, 0, 0]
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = 'rgba(0, 0, 0, 0)'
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

    function effectiveBg(el) {
      const stack = []
      for (let p = el; p; p = p.parentElement) {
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

    function contrast(fg, bg) {
      const l1 = relLum(fg)
      const l2 = relLum(bg)
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
    }

    return sels.map((sel) => {
      const el = document.querySelector(sel)
      if (!el) return { sel, missing: true }
      const cs = getComputedStyle(el)
      const bg = effectiveBg(el)
      const fg = over(parseColor(cs.color), bg)
      const rect = el.getBoundingClientRect()
      return {
        sel,
        ratio: Number(contrast(fg, bg).toFixed(2)),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      }
    })
  }, selectors)
}

async function main() {
  let server
  let baseUrl = process.env.BASE_URL
  if (!baseUrl) {
    const port = process.env.KBC_TEST_PORT || '4182'
    baseUrl = `http://127.0.0.1:${port}`
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    const ready = await waitForUrl(`${baseUrl}/margin/kpi-board`)
    assert.ok(ready, `vitepress preview failed to start on ${baseUrl}`)
    assert.ok(await waitForUrl(`${baseUrl}/felix/kpi-board`), 'felix kpi-board preview missing')
  }

  const screenshotDir = process.env.SCREENSHOT_DIR
  if (screenshotDir) fs.mkdirSync(screenshotDir, { recursive: true })

  const browser = await chromium.launch({ executablePath: pickChrome() })
  try {
    const checkSelectors = [
      '.ui-kbc__heading',
      '.ui-statc__label span',
      '.ui-statc__value',
      '.ui-statc__vs',
      '.ui-kbc__pick-button',
      '.ui-kbc__label',
      '.ui-kbc__figure b',
      '.ui-kbc__legend',
      '.ui-kbc__action',
      '.mg-kbc-demo__btn[aria-pressed="true"]',
      '.mg-kbc-demo__status',
    ]

    for (const route of ['/margin/kpi-board', '/felix/kpi-board']) {
    for (const width of [1280, 375]) {
      for (const colorScheme of ['dark', 'light']) {
        const ctx = await browser.newContext({
          viewport: { width, height: 980 },
          colorScheme,
        })
        const page = await ctx.newPage()
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))

        await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(350)

        if (route.startsWith('/felix/')) {
          assert.equal(await page.evaluate(() => document.documentElement.classList.contains('felix')), true)
          const navToggle = await page.locator('.VPNav .fx-theme-toggle, .VPNavBar .fx-theme-toggle').count()
          assert.equal(navToggle, 0, 'TEM-415: Felix theme toggle stays out of the navbar')
        }

        for (const previewMode of ['light', 'dark']) {
          if (previewMode === 'dark') {
            await page.locator('.mg-guide-toggle', { hasText: /Dark preview/i }).click()
            await page.waitForTimeout(250)
          }

          const state = await page.evaluate(() => {
            const demo = document.querySelector('.mg-kbc-demo')
            const board = document.querySelector('.ui-kbc')
            const stats = document.querySelectorAll('.ui-statc').length
            const cs = getComputedStyle(demo)
            return {
              ownBg: cs.backgroundColor,
              colorScheme: cs.colorScheme,
              overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
              stats,
              heading: document.querySelector('.ui-kbc__heading')?.textContent?.trim() || '',
              range: document.querySelector('[data-picker="range"] .ui-kbc__pick-button')?.textContent?.trim() || '',
              overview: Boolean(document.querySelector('.ui-kbc__overview')),
              focus: Boolean(document.querySelector('.ui-kbc__focus')),
              boardWidth: board ? Math.round(board.getBoundingClientRect().width) : 0,
            }
          })

          assert.equal(
            state.ownBg,
            'rgba(0, 0, 0, 0)',
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-kbc-demo must stay transparent, got ${state.ownBg}`,
          )
          assert.equal(
            state.colorScheme,
            previewMode,
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-kbc-demo color-scheme should match preview`,
          )
          assert.equal(state.overflowX, false, `[${width} os=${colorScheme} preview=${previewMode}] no page-level horizontal overflow`)
          assert.equal(state.stats, 3, 'three trend cards')
          assert.equal(state.heading, 'Dashboard')
          assert.match(state.range, /Last 30 days/)
          assert.equal(state.overview, true)
          assert.equal(state.focus, true)
          assert.equal(errors.length, 0, `page errors: ${errors.join('; ')}`)

          if (width === 1280) {
            const layout = await page.evaluate(() => {
              const stats = [...document.querySelectorAll('.ui-statc')].map((el) => Math.round(el.getBoundingClientRect().width))
              const overview = Math.round(document.querySelector('.ui-kbc__overview').getBoundingClientRect().width)
              const focus = Math.round(document.querySelector('.ui-kbc__focus').getBoundingClientRect().width)
              const board = Math.round(document.querySelector('.ui-kbc').getBoundingClientRect().width)
              return { stats, overview, focus, board }
            })
            assert.ok(layout.board > 820, `[1280 ${previewMode}] board width ${layout.board} should exceed 820px`)
            assert.ok(
              layout.stats.every((w) => w < layout.board * 0.45),
              `[1280 ${previewMode}] stat cards should sit three-up, got ${JSON.stringify(layout)}`,
            )
            assert.ok(
              layout.overview > layout.focus * 1.4,
              `[1280 ${previewMode}] overview should be wider than focus, got ${JSON.stringify(layout)}`,
            )
          }

          const contrast = await inspectSelectors(page, checkSelectors)
          for (const row of contrast) {
            assert.equal(row.missing, undefined, `missing selector ${row.sel}`)
            assert.ok(
              row.ratio >= 4.5,
              `[${width} os=${colorScheme} preview=${previewMode}] ${row.sel} contrast ${row.ratio}:1 < 4.5`,
            )
          }

          if (width === 375) {
            const stacked = await page.evaluate(() => {
              const board = Math.round(document.querySelector('.ui-kbc').getBoundingClientRect().width)
              const widths = [...document.querySelectorAll('.ui-statc, .ui-kbc__overview, .ui-kbc__focus')].map((el) =>
                Math.round(el.getBoundingClientRect().width),
              )
              return { board, widths }
            })
            assert.ok(
              stacked.widths.every((w) => w > stacked.board * 0.85),
              `[375 ${previewMode}] cards should stack, got ${JSON.stringify(stacked)}`,
            )
            const targets = await page.evaluate(() => {
              const sels = ['.ui-kbc__pick-button', '.ui-kbc__setup', '.ui-kbc__action', '.mg-kbc-demo__btn']
              return sels.map((sel) => {
                const el = document.querySelector(sel)
                const r = el.getBoundingClientRect()
                return { sel, height: Math.round(r.height) }
              })
            })
            for (const t of targets) {
              assert.ok(t.height >= 44, `[375 ${previewMode}] ${t.sel} height ${t.height} < 44`)
            }
          }

          if (route.startsWith('/felix/')) {
            const blues = await page.evaluate(() => {
              const accent = getComputedStyle(document.querySelector('.ui-kbc')).getPropertyValue('--ui-kbc-accent').trim()
              const focus = getComputedStyle(document.querySelector('.ui-kbc')).getPropertyValue('--ui-kbc-focus').trim()
              return { accent, focus }
            })
            assert.doesNotMatch(
              `${blues.accent} ${blues.focus}`,
              /#6389ea|#2b59d4|#7da0f5|#88a8f5/i,
              `[felix ${width} ${previewMode}] Margin blues leaked: ${JSON.stringify(blues)}`,
            )
          }

          if (screenshotDir) {
            const slug = route.includes('/felix/') ? 'felix' : 'margin'
            await page.locator('.ui-kbc').screenshot({
              path: path.join(screenshotDir, `kpi-board-${slug}-${width}-${previewMode}.png`),
            })
          }
        }

        await ctx.close()
      }
    }
    }

    // Interaction: range, segment, keyboard charts, container stacking, reduced motion
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 980 }, colorScheme: 'light' })
    const page = await ctx.newPage()
    await page.goto(`${baseUrl}/margin/kpi-board`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(300)

    const revenueBefore = await page.locator('.ui-statc__value').first().textContent()
    await page.locator('[data-picker="range"] .ui-kbc__pick-button').click()
    await page.locator('[data-picker="range"] [role="option"]', { hasText: 'Last 7 days' }).click()
    await page.waitForTimeout(450)
    const revenueAfter = await page.locator('.ui-statc__value').first().textContent()
    assert.notEqual(revenueAfter, revenueBefore, 'range change updates headline revenue')
    assert.match(await page.locator('[data-picker="range"] .ui-kbc__pick-button').innerText(), /Last 7 days/)

    const overviewBefore = await page.locator('.ui-kbc__overview .ui-kbc__figure b').textContent()
    const statStill = await page.locator('.ui-statc__value').first().textContent()
    await page.locator('[data-picker="segment"] .ui-kbc__pick-button').click()
    await page.locator('[data-picker="segment"] [role="option"]', { hasText: 'Pro' }).click()
    await page.waitForTimeout(400)
    const overviewAfter = await page.locator('.ui-kbc__overview .ui-kbc__figure b').textContent()
    assert.notEqual(overviewAfter, overviewBefore, 'segment change updates overview total')
    assert.equal(await page.locator('.ui-statc__value').first().textContent(), statStill, 'segment change leaves stat cards still')

    const rangeBtn = page.locator('[data-picker="range"] .ui-kbc__pick-button')
    await rangeBtn.focus()
    await page.keyboard.press('ArrowDown')
    assert.equal(await rangeBtn.getAttribute('aria-expanded'), 'true')
    await page.keyboard.press('Escape')
    assert.equal(await rangeBtn.getAttribute('aria-expanded'), 'false')

    const plot = page.locator('.ui-statc .ui-trc__plot').first()
    await plot.focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(120)
    assert.equal(await page.locator('.ui-statc .ui-trc__tag').first().getAttribute('data-open'), 'true')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(80)
    assert.equal(await page.locator('.ui-statc .ui-trc__tag').first().getAttribute('data-open'), null)

    await page.locator('.ui-kbc__overview .ui-trc__plot').focus()
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(120)
    assert.equal(await page.locator('.ui-kbc__overview .ui-trc__tooltip').getAttribute('data-open'), 'true')
    const tooltipText = await page.locator('.ui-kbc__overview .ui-trc__tooltip').innerText()
    assert.match(tooltipText, /This period/)
    assert.match(tooltipText, /Last period/)

    await page.locator('.mg-kbc-demo__btn', { hasText: '460px' }).click()
    await page.waitForTimeout(250)
    const stacked = await page.evaluate(() => {
      const slots = [...document.querySelectorAll('.ui-kbc__slot, .ui-kbc__overview, .ui-kbc__focus')]
      const widths = slots.map((el) => Math.round(el.getBoundingClientRect().width))
      return { widths, board: Math.round(document.querySelector('.ui-kbc').getBoundingClientRect().width) }
    })
    assert.ok(stacked.board <= 470, `narrow stage width ${stacked.board}`)
    assert.ok(
      stacked.widths.every((w) => w > stacked.board * 0.85),
      `cards should stack at 460px, got ${JSON.stringify(stacked)}`,
    )

    await page.locator('.mg-kbc-demo__btn', { hasText: /Gaps/ }).click()
    await page.waitForTimeout(500)
    const edge = await page.evaluate(() => {
      const revenueCard = document.querySelector('.ui-statc')
      const revenueMeta = revenueCard?.querySelector('.ui-statc__meta')
      const focusFigure = document.querySelector('.ui-kbc__focus .ui-kbc__figure b')?.textContent || ''
      return { revenueHasBadge: Boolean(revenueMeta), focusFigure }
    })
    assert.equal(edge.revenueHasBadge, false, 'previous = 0 omits the change badge')
    assert.match(edge.focusFigure, /1 license\b/)

    await ctx.close()

    const reduced = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: 'reduce',
    })
    const rpage = await reduced.newPage()
    await rpage.goto(`${baseUrl}/margin/kpi-board`, { waitUntil: 'networkidle' })
    await rpage.waitForTimeout(200)
    const motion = await rpage.evaluate(() => {
      const card = document.querySelector('.ui-kbc__card')
      const line = document.querySelector('.ui-trc__lines')
      return {
        cardAnim: getComputedStyle(card).animationName,
        lineAnim: getComputedStyle(line).animationName,
      }
    })
    assert.equal(motion.cardAnim, 'none')
    assert.equal(motion.lineAnim, 'none')
    await reduced.close()

    const felixDark = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    const felixPage = await felixDark.newPage()
    await felixPage.goto(`${baseUrl}/felix/kpi-board`, { waitUntil: 'networkidle' })
    await felixPage.evaluate(() => {
      document.documentElement.classList.add('felix', 'felix-dark')
    })
    await felixPage.waitForTimeout(200)
    const felixDarkState = await felixPage.evaluate(() => {
      const board = document.querySelector('.ui-kbc')
      const cs = getComputedStyle(board)
      return {
        card: cs.getPropertyValue('--ui-kbc-card').trim(),
        accent: cs.getPropertyValue('--ui-kbc-accent').trim(),
        felix: document.documentElement.classList.contains('felix'),
        dark: document.documentElement.classList.contains('felix-dark'),
      }
    })
    assert.equal(felixDarkState.felix, true)
    assert.equal(felixDarkState.dark, true)
    assert.equal(felixDarkState.card, '#234343', `felix-dark card token, got ${felixDarkState.card}`)
    assert.equal(felixDarkState.accent, '#2bf2f1', `felix-dark accent token, got ${felixDarkState.accent}`)
    await felixDark.close()

    console.log(
      'kpi-board browser verification (Margin+Felix 1280/375, OS light/dark, preview light/dark, range/segment, keyboard charts, 460px stack, edge cases, AA contrast, 44px touch, reduced motion, felix-dark): PASS',
    )
  } finally {
    await browser.close()
    if (server) server.kill('SIGTERM')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
