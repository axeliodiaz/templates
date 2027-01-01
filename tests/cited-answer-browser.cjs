// Browser verification for Cited Answer (/margin/cited-answer and /felix/cited-answer):
// 1280px & 375px, light & dark previews under OS light & OS dark, citation/chip
// highlight, passage panel, copy quote, Esc focus return, +N overflow, no action,
// WCAG AA contrast, 44px touch targets, no horizontal overflow, reduced motion.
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
        color: cs.color,
        effectiveBg: bg.slice(0, 3).map((v) => Math.round(v)),
        ratio: Number(contrast(fg, bg).toFixed(2)),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      }
    })
  }, selectors)
}

async function capturePreview(page, screenshotDir, filename) {
  if (!screenshotDir) return
  const cssTag = await page.addStyleTag({
    content: '.VPNav,.VPLocalNav,.tpl-theme-toggle{visibility:hidden!important}',
  })
  const preview = page.locator('.mg-guide-preview').first()
  await preview.scrollIntoViewIfNeeded()
  await page.waitForTimeout(160)
  await preview.screenshot({ path: path.join(screenshotDir, filename) })
  await cssTag.evaluate((el) => el.remove())
}

async function main() {
  let server
  let baseUrl = process.env.BASE_URL
  if (!baseUrl) {
    const port = process.env.CA_TEST_PORT || '4188'
    baseUrl = `http://127.0.0.1:${port}`
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    const ready = await waitForUrl(`${baseUrl}/margin/cited-answer`)
    assert.ok(ready, `vitepress preview failed to start on ${baseUrl}`)
    assert.ok(await waitForUrl(`${baseUrl}/felix/cited-answer`), 'felix cited-answer preview missing')
  }

  const screenshotDir = process.env.SCREENSHOT_DIR
  if (screenshotDir) fs.mkdirSync(screenshotDir, { recursive: true })

  const browser = await chromium.launch({ executablePath: pickChrome() })
  try {
    const checkSelectors = [
      '.mg-ca-demo__btn[aria-pressed="true"]',
      '.mg-ca-demo__status',
      '.ui-ca__p',
      '.ui-ca__meta',
      '.ui-ca__chip-name',
      '.ui-ca__caption',
      '.ui-ca__action-label',
    ]

    for (const route of ['/margin/cited-answer', '/felix/cited-answer']) {
      for (const width of [1280, 375]) {
        for (const colorScheme of ['dark', 'light']) {
          const ctx = await browser.newContext({
            viewport: { width, height: 900 },
            colorScheme,
          })
          const page = await ctx.newPage()
          const errors = []
          page.on('pageerror', (e) => errors.push(e.message))

          await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
          await page.waitForTimeout(300)
          if (route.startsWith('/felix/')) {
            assert.equal(await page.evaluate(() => document.documentElement.classList.contains('felix')), true)
          }

          for (const previewMode of ['light', 'dark']) {
            if (previewMode === 'dark') {
              await page.locator('.mg-guide-toggle', { hasText: /Dark preview/i }).click()
              await page.waitForTimeout(250)
            }

            const state = await page.evaluate(() => {
              const demo = document.querySelector('.mg-ca-demo')
              const cs = getComputedStyle(demo)
              const card = document.querySelector('.ui-ca').getBoundingClientRect()
              return {
                ownBg: cs.backgroundColor,
                colorScheme: cs.colorScheme,
                overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
                cardWidth: Math.round(card.width),
                cardRight: Math.round(card.right),
                caption: document.querySelector('.ui-ca__caption')?.textContent || '',
              }
            })

            assert.equal(state.ownBg, 'rgba(0, 0, 0, 0)', `[${route} ${width} ${previewMode}] demo stays transparent`)
            assert.equal(state.colorScheme, previewMode, `[${route} ${width}] color-scheme matches preview`)
            assert.equal(state.overflowX, false, `[${route} ${width} ${previewMode}] no horizontal page overflow`)
            assert.ok(state.cardWidth <= 461, `[${width}] card max-width <= 460px, got ${state.cardWidth}`)
            assert.match(state.caption, /5 of 6 sentences backed by a source/)

            const results = await inspectSelectors(page, checkSelectors)
            for (const r of results) {
              assert.ok(!r.missing, `missing selector ${r.sel}`)
              assert.ok(
                r.ratio >= 4.5,
                `[${route} ${width} os=${colorScheme} preview=${previewMode}] ${r.sel} contrast ${r.ratio}:1 < 4.5:1`,
              )
            }

            if (screenshotDir) {
              const slug = route.startsWith('/felix/') ? 'felix' : 'margin'
              await capturePreview(page, screenshotDir, `cited-answer-${slug}-${width}-${previewMode}.png`)
            }

            if (width <= 640) {
              const controls = await page.locator('.ui-ca__chip, .ui-ca__action, .mg-ca-demo__btn').all()
              for (const btn of controls) {
                const box = await btn.boundingBox()
                assert.ok(
                  box && box.height >= 44 && box.width >= 44,
                  `[${width} preview=${previewMode}] touch target < 44px: ${JSON.stringify(box)}`,
                )
              }
            }
          }

          assert.deepEqual(errors, [], `page errors on ${route} ${width} os=${colorScheme}`)
          await ctx.close()
        }
      }
    }

    for (const route of ['/margin/cited-answer', '/felix/cited-answer']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
      const page = await ctx.newPage()
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(250)

      const marker = page.locator('.ui-ca__marker').first()
      await marker.hover()
      await page.waitForTimeout(120)
      assert.equal(await page.locator('.ui-ca__seg.is-lit').count() > 0, true, 'citation hover tints sentence')
      assert.equal(await page.locator('.ui-ca__chip.is-lit').count() > 0, true, 'citation hover lights chip')

      const chip = page.locator('.ui-ca__chip').nth(1)
      await chip.hover()
      await page.waitForTimeout(120)
      assert.match(await page.locator('.ui-ca__caption').innerText(), /Latency Notes/)
      assert.equal(await page.locator('.ui-ca__seg.is-dim').count() > 0, true, 'chip hover dims other sentences')

      await marker.click()
      await page.waitForTimeout(200)
      assert.equal(await page.locator('.ui-ca__fold').getAttribute('inert'), null)
      assert.match(await page.locator('.ui-ca__quote').innerText(), /read instead of recomputed/)
      assert.ok(await page.locator('.ui-ca__quote mark').count() >= 1)

      await page.locator('.ui-ca__copy').click()
      await page.waitForTimeout(120)
      assert.match(await page.locator('.ui-ca__live').innerText(), /Quote copied/)

      await page.keyboard.press('Escape')
      await page.waitForTimeout(120)
      assert.equal(await page.locator('.ui-ca').evaluate((el) => el.classList.contains('ui-ca--open')), false)
      const focused = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || '')
      assert.match(focused, /Source 1: Tokenwise/)

      await page.locator('.mg-ca-demo__btn', { hasText: '+N sources' }).click()
      await page.waitForTimeout(250)
      const more = page.locator('button.ui-ca__more')
      if (await more.count()) {
        await more.click()
        await page.waitForTimeout(150)
        assert.equal(await page.locator('.ui-ca__chip').count(), 6)
      } else {
        assert.ok(await page.locator('.ui-ca__chip').count() >= 3)
      }

      await page.locator('.mg-ca-demo__btn', { hasText: 'No action' }).click()
      await page.waitForTimeout(200)
      assert.equal(await page.locator('.ui-ca__action').count(), 0)

      await page.locator('.ui-ca__chip').first().focus()
      await page.keyboard.press('ArrowRight')
      const afterArrow = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || '')
      assert.match(afterArrow, /Source 2: Latency Notes/)

      await ctx.close()
    }

    const reduced = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: 'reduce',
    })
    const rpage = await reduced.newPage()
    await rpage.goto(`${baseUrl}/margin/cited-answer`, { waitUntil: 'networkidle' })
    const durations = await rpage.evaluate(() => {
      const el = document.querySelector('.ui-ca__fold')
      const cs = getComputedStyle(el)
      return { transition: cs.transitionDuration, animation: cs.animationDuration }
    })
    assert.ok(
      durations.transition === '0s' || durations.transition.split(',').every((v) => v.trim() === '0s'),
      `reduced motion should zero transitions, got ${durations.transition}`,
    )
    await reduced.close()

    console.log(
      'cited-answer browser verification (Margin + Felix, 1280/375, OS light/dark, preview light/dark, citation/chip highlight, panel, copy, Esc focus, +N, no action, AA contrast, 44px touch, reduced motion): PASS',
    )
  } finally {
    await browser.close()
    if (server) server.kill('SIGTERM')
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
