// Browser verification for Margin AI Answer (/margin/ai-answer):
// 1280px & 375px viewports, light & dark previews under OS light & OS dark mode,
// responsive source counts (3 + +3 desktop, 2 + +4 mobile), +N expansion,
// streaming/Stop/aria-busy, citation keyboard Tab & Esc popover, negative feedback form,
// follow-up streaming, WCAG AA contrast >= 4.5:1, 44px mobile touch targets, and reduced motion.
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
      return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.7152 * 0 + 0.0722 * lin[2]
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
        ownBg: cs.backgroundColor,
        effectiveBg: bg.slice(0, 3).map((v) => Math.round(v)),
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
    const port = process.env.AIA_TEST_PORT || '4181'
    baseUrl = `http://127.0.0.1:${port}`
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    const ready = await waitForUrl(`${baseUrl}/margin/ai-answer`)
    assert.ok(ready, `vitepress preview failed to start on ${baseUrl}`)
  }

  const screenshotDir = process.env.SCREENSHOT_DIR
  if (screenshotDir) fs.mkdirSync(screenshotDir, { recursive: true })

  const browser = await chromium.launch({ executablePath: pickChrome() })
  try {
    const checkSelectors = [
      '.mg-aia-demo__btn[aria-pressed="true"]',
      '.mg-aia-demo__status',
      '.ui-aia__question',
      '.ui-aia__status',
      '.ui-aia__source-title',
      '.ui-aia__source-desc',
      '.ui-aia__more-tile',
      '.ui-aia__p',
      '.ui-aia__cite',
      '.ui-aia__followup--primary',
      '.ui-aia__followup:nth-child(2)',
    ]

    for (const width of [1280, 375]) {
      for (const colorScheme of ['dark', 'light']) {
        const ctx = await browser.newContext({
          viewport: { width, height: 900 },
          colorScheme,
        })
        const page = await ctx.newPage()
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))

        await page.goto(`${baseUrl}/margin/ai-answer`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(300)

        for (const previewMode of ['light', 'dark']) {
          if (previewMode === 'dark') {
            await page.locator('.mg-guide-toggle', { hasText: /Dark preview/i }).click()
            await page.waitForTimeout(250)
          }

          const state = await page.evaluate(() => {
            const demo = document.querySelector('.mg-aia-demo')
            const cs = getComputedStyle(demo)
            const sourceCards = document.querySelectorAll('.ui-aia__source-card').length
            const moreText = document.querySelector('.ui-aia__more-tile')?.textContent?.trim() || ''
            return {
              ownBg: cs.backgroundColor,
              colorScheme: cs.colorScheme,
              overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
              sourceCards,
              moreText,
            }
          })

          assert.equal(
            state.ownBg,
            'rgba(0, 0, 0, 0)',
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-aia-demo must stay transparent, got ${state.ownBg}`,
          )
          assert.equal(
            state.colorScheme,
            previewMode,
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-aia-demo color-scheme should match preview`,
          )
          assert.equal(
            state.overflowX,
            false,
            `[${width} os=${colorScheme} preview=${previewMode}] no horizontal page overflow`,
          )

          // Verify responsive source card limits: 3 + "+3" desktop, 2 + "+4" mobile
          if (width >= 480) {
            assert.equal(state.sourceCards, 3, `[${width}] desktop shows 3 source cards`)
            assert.equal(state.moreText, '+3', `[${width}] desktop shows +3 tile`)
          } else {
            assert.equal(state.sourceCards, 2, `[${width}] mobile shows 2 source cards`)
            assert.equal(state.moreText, '+4', `[${width}] mobile shows +4 tile`)
          }

          const results = await inspectSelectors(page, checkSelectors)
          for (const r of results) {
            assert.ok(!r.missing, `missing selector ${r.sel}`)
            assert.ok(
              r.ratio >= 4.5,
              `[${width} os=${colorScheme} preview=${previewMode}] ${r.sel} contrast ${r.ratio}:1 < 4.5:1 (fg=${r.color} bg=rgb(${r.effectiveBg.join(',')}))`,
            )
            if (previewMode === 'light' && ['.ui-aia__question', '.ui-aia__p'].includes(r.sel)) {
              const avg = (r.effectiveBg[0] + r.effectiveBg[1] + r.effectiveBg[2]) / 3
              assert.ok(
                avg > 235,
                `[${width} os=${colorScheme} preview=light] ${r.sel} effective bg must be light, got rgb(${r.effectiveBg.join(',')})`,
              )
            }
          }

          // Mobile touch targets >= 44x44px on standalone interactive controls
          if (width <= 640) {
            const controls = await page
              .locator('.mg-aia-demo__btn, .ui-aia__more-tile, .ui-aia__icon-btn, .ui-aia__followup')
              .all()
            assert.ok(controls.length >= 10, 'expected demo, +N, action, and follow-up controls')
            for (const btn of controls) {
              const box = await btn.boundingBox()
              assert.ok(
                box && box.height >= 44 && box.width >= 44,
                `[${width} preview=${previewMode}] touch target < 44px: ${JSON.stringify(box)}`,
              )
            }
          }

          if (screenshotDir && colorScheme === 'dark') {
            const cssTag = await page.addStyleTag({
              content: '.VPNav,.VPLocalNav,.tpl-theme-toggle{visibility:hidden!important}',
            })
            const preview = page.locator('.mg-guide-preview').first()
            await preview.scrollIntoViewIfNeeded()
            await page.waitForTimeout(150)
            await preview.screenshot({
              path: path.join(screenshotDir, `ai-answer-${width}-${previewMode}.png`),
            })
            await cssTag.evaluate((el) => el.remove())
          }
        }

        assert.deepEqual(errors, [], `pageerror on ${width} os=${colorScheme}`)
        await ctx.close()
      }
    }

    // End-to-end interactive flow verification (keyboard Tab/Esc, +N expansion, streaming/Stop, feedback, follow-up)
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' })
      const page = await ctx.newPage()
      await page.goto(`${baseUrl}/margin/ai-answer`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(250)

      // 1. Expand +3 sources -> 6 cards
      await page.locator('.ui-aia__more-tile').click()
      await page.waitForTimeout(120)
      assert.equal(await page.locator('.ui-aia__source-card').count(), 6, 'expanding +3 reveals 6 source cards')
      await page.locator('.ui-aia__collapse-sources').click()
      await page.waitForTimeout(120)
      assert.equal(await page.locator('.ui-aia__source-card').count(), 3, 'collapsing restores 3 source cards')

      // 2. Keyboard Tab onto citation chip opens popover & Escape closes it
      const firstCite = page.locator('.ui-aia__cite').first()
      await firstCite.focus()
      await page.keyboard.press('Tab')
      // Focus back on first citation to verify focus-visible ring & tooltip
      await page.keyboard.press('Shift+Tab')
      await page.waitForTimeout(120)
      const tipVisible = await page.locator('.ui-aia__popover[role="tooltip"]').isVisible()
      assert.equal(tipVisible, true, 'citation popover visible on keyboard focus')
      const outlineWidth = await page.evaluate(() =>
        parseFloat(getComputedStyle(document.activeElement).outlineWidth),
      )
      assert.ok(outlineWidth >= 2, `expected >= 2px focus outline on citation chip, got ${outlineWidth}px`)

      if (screenshotDir) {
        const cssTag = await page.addStyleTag({
          content: '.VPNav,.VPLocalNav,.tpl-theme-toggle{visibility:hidden!important}',
        })
        await page.locator('.mg-guide-preview').first().screenshot({
          path: path.join(screenshotDir, 'ai-answer-1280-citation-popover.png'),
        })
        await cssTag.evaluate((el) => el.remove())
      }

      await page.keyboard.press('Escape')
      await page.waitForTimeout(100)
      assert.equal(await page.locator('.ui-aia__popover').count(), 0, 'Escape dismisses citation popover')

      // 3. Streaming preset -> aria-busy="true", "Reading 6 sources", Stop button works
      await page.locator('.mg-aia-demo__btn', { hasText: 'Streaming' }).click()
      await page.waitForTimeout(350)
      assert.equal(await page.locator('.ui-aia__body').getAttribute('aria-busy'), 'true', 'aria-busy="true" while streaming')
      assert.match(await page.locator('.ui-aia__status').textContent(), /Reading 6 sources/)
      assert.equal(await page.locator('.ui-aia__stop-btn').isVisible(), true, 'Stop button visible while streaming')

      if (screenshotDir) {
        const cssTag = await page.addStyleTag({
          content: '.VPNav,.VPLocalNav,.tpl-theme-toggle{visibility:hidden!important}',
        })
        await page.locator('.mg-guide-preview').first().screenshot({
          path: path.join(screenshotDir, 'ai-answer-1280-streaming.png'),
        })
        await cssTag.evaluate((el) => el.remove())
      }

      await page.locator('.ui-aia__stop-btn').click()
      await page.waitForTimeout(150)
      assert.equal(await page.locator('.ui-aia__body').getAttribute('aria-busy'), 'false', 'aria-busy="false" after Stop')
      assert.match(await page.locator('.ui-aia__status').textContent(), /Stopped/)

      // 4. Negative feedback flow
      await page.locator('.mg-aia-demo__btn', { hasText: 'Complete' }).click()
      await page.waitForTimeout(150)
      await page.locator('.ui-aia__icon-btn[aria-label="Not helpful"]').click()
      await page.waitForTimeout(120)
      assert.equal(await page.locator('.ui-aia__feedback-panel').isVisible(), true, 'negative feedback panel opens')
      await page.locator('.ui-aia__reason-chip', { hasText: 'Wrong source' }).click()
      if (screenshotDir) {
        const cssTag = await page.addStyleTag({
          content: '.VPNav,.VPLocalNav,.tpl-theme-toggle{visibility:hidden!important}',
        })
        await page.locator('.mg-guide-preview').first().screenshot({
          path: path.join(screenshotDir, 'ai-answer-1280-feedback.png'),
        })
        await cssTag.evaluate((el) => el.remove())
      }
      await page.locator('.ui-aia__feedback-submit').click()
      await page.waitForTimeout(120)
      assert.match(await page.locator('.ui-aia__feedback-confirm').textContent(), /Wrong source/)

      // 5. Follow-up question triggers new streamed answer
      await page.locator('.ui-aia__followup', { hasText: 'Budget per person' }).click()
      await page.waitForTimeout(250)
      assert.match(await page.locator('.ui-aia__question').textContent(), /budget per person/i)

      await ctx.close()
    }

    // Reduced motion check: 0 running CSS animations inside .mg-aia-demo
    {
      const ctx = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        colorScheme: 'dark',
        reducedMotion: 'reduce',
      })
      const page = await ctx.newPage()
      await page.goto(`${baseUrl}/margin/ai-answer`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(200)
      const runningAnimations = await page.evaluate(() =>
        document
          .querySelector('.mg-aia-demo')
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running').length,
      )
      assert.equal(runningAnimations, 0, `expected 0 running animations under reduced motion, got ${runningAnimations}`)
      // Also check that switching to Streaming under reduced motion still keeps 0 CSS animations
      await page.locator('.mg-aia-demo__btn', { hasText: 'Streaming' }).click()
      await page.waitForTimeout(150)
      const runningStreaming = await page.evaluate(() =>
        document
          .querySelector('.mg-aia-demo')
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running').length,
      )
      assert.equal(runningStreaming, 0, `expected 0 running animations in streaming preset under reduced motion, got ${runningStreaming}`)
      await ctx.close()
    }

    console.log('ai-answer browser verification (1280/375, OS light/dark, preview light/dark, 3/+3 & 2/+4 sources, Tab/Esc popover, streaming/Stop, feedback, follow-ups, AA contrast, 44px touch, reduced motion): PASS')
  } finally {
    await browser.close()
    if (server) server.kill()
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
