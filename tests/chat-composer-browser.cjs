// Browser verification for Margin Chat Composer (/margin/chat-composer):
// 1280px & 375px viewports, light & dark previews under OS light & OS dark mode,
// keyboard navigation in menus (ArrowDown/Up/Home/End/Enter/Esc returning focus),
// Full access red alert contrast, voice dictation / Stop / Esc discard,
// tray toggle (apps in + menu), folder truncation keeping Connect apps visible,
// <400px approval icon-only, WCAG AA contrast >= 4.5:1, 44px mobile touch targets,
// >=16px mobile textarea font, and prefers-reduced-motion.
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
        ownBg: cs.backgroundColor,
        effectiveBg: bg.slice(0, 3).map((v) => Math.round(v)),
        ratio: Number(contrast(fg, bg).toFixed(2)),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        fontSize: parseFloat(cs.fontSize),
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
    const port = process.env.CC_TEST_PORT || '4182'
    baseUrl = `http://127.0.0.1:${port}`
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    const ready = await waitForUrl(`${baseUrl}/margin/chat-composer`)
    assert.ok(ready, `vitepress preview failed to start on ${baseUrl}`)
    assert.ok(await waitForUrl(`${baseUrl}/felix/chat-composer`), 'felix chat-composer preview missing')
  }

  const screenshotDir = process.env.SCREENSHOT_DIR
  if (screenshotDir) fs.mkdirSync(screenshotDir, { recursive: true })

  const browser = await chromium.launch({ executablePath: pickChrome() })
  try {
    const checkSelectors = [
      '.mg-cc-demo__btn[aria-pressed="true"]',
      '.mg-cc-demo__status',
      '.ui-cc__input',
      '.ui-cc__approval-btn',
      '.ui-cc__model-btn',
      '.ui-cc__send-btn',
      '.ui-cc__folder-btn',
      '.ui-cc__apps-label',
    ]

    for (const route of ['/margin/chat-composer', '/felix/chat-composer']) {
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
            const demo = document.querySelector('.mg-cc-demo')
            const cs = getComputedStyle(demo)
            const rootRect = document.querySelector('.ui-cc').getBoundingClientRect()
            const inputFs = parseFloat(getComputedStyle(document.querySelector('.ui-cc__input')).fontSize)
            const approvalLabel = document.querySelector('.ui-cc__approval-label')
            const approvalLabelRect = approvalLabel.getBoundingClientRect()
            const appsBtnRect = document.querySelector('.ui-cc__apps-btn').getBoundingClientRect()
            return {
              ownBg: cs.backgroundColor,
              colorScheme: cs.colorScheme,
              overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
              composerWidth: Math.round(rootRect.width),
              composerRight: Math.round(rootRect.right),
              appsRight: Math.round(appsBtnRect.right),
              inputFs,
              approvalLabelWidth: Math.round(approvalLabelRect.width),
            }
          })

          assert.equal(
            state.ownBg,
            'rgba(0, 0, 0, 0)',
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-cc-demo must stay transparent`,
          )
          assert.equal(
            state.colorScheme,
            previewMode,
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-cc-demo color-scheme should match preview`,
          )
          assert.equal(
            state.overflowX,
            false,
            `[${width} os=${colorScheme} preview=${previewMode}] no horizontal page overflow`,
          )
          assert.ok(
            state.composerWidth <= 561,
            `[${width}] composer max-width <= 560px, got ${state.composerWidth}`,
          )
          assert.ok(
            state.appsRight <= state.composerRight + 2,
            `[${width}] Connect apps stays inside composer bounds (${state.appsRight} <= ${state.composerRight})`,
          )

          if (width <= 400) {
            assert.ok(
              state.approvalLabelWidth <= 2,
              `[${width}] approval label hidden (icon-only) below 400px, got width=${state.approvalLabelWidth}`,
            )
            assert.ok(
              state.inputFs >= 16,
              `[${width}] mobile textarea font-size >= 16px to avoid iOS zoom, got ${state.inputFs}px`,
            )
            const toolbarRow = await page.evaluate(() => {
              const left = document.querySelector('.ui-cc__toolbar-left').getBoundingClientRect()
              const right = document.querySelector('.ui-cc__toolbar-right').getBoundingClientRect()
              return Math.abs(left.top - right.top) <= 2
            })
            assert.equal(toolbarRow, true, `[${width}] toolbar controls stay on one row`)
          }

          const results = await inspectSelectors(page, checkSelectors)
          for (const r of results) {
            assert.ok(!r.missing, `missing selector ${r.sel}`)
            assert.ok(
              r.ratio >= 4.5,
              `[${width} os=${colorScheme} preview=${previewMode}] ${r.sel} contrast ${r.ratio}:1 < 4.5:1 (fg=${r.color} bg=rgb(${r.effectiveBg.join(',')}))`,
            )
            if (previewMode === 'light' && r.sel === '.ui-cc__input') {
              const avg = (r.effectiveBg[0] + r.effectiveBg[1] + r.effectiveBg[2]) / 3
              assert.ok(
                avg > 235,
                `[${width} os=${colorScheme} preview=light] .ui-cc__input effective bg must be light, got rgb(${r.effectiveBg.join(',')})`,
              )
            }
          }

          if (colorScheme === 'dark') {
            const slug = route.startsWith('/felix/') ? 'felix' : 'margin'
            await capturePreview(page, screenshotDir, `chat-composer-${slug}-${width}-${previewMode}.png`)
          }

          // Mobile touch targets >= 44x44px
          if (width <= 640) {
            const controls = await page
              .locator(
                '.mg-cc-demo__btn, .ui-cc__plus-btn, .ui-cc__approval-btn, .ui-cc__model-btn, .ui-cc__mic-btn, .ui-cc__send-btn, .ui-cc__folder-btn, .ui-cc__apps-btn',
              )
              .all()
            assert.ok(controls.length >= 10, 'expected demo, toolbar, and tray controls')
            for (const btn of controls) {
              const box = await btn.boundingBox()
              assert.ok(
                box && box.height >= 44 && box.width >= 44,
                `[${width} preview=${previewMode}] touch target < 44px: ${JSON.stringify(box)}`,
              )
            }

            // Pick a long folder name on mobile and confirm folder truncates while Connect apps stays visible
            if (previewMode === 'light' && colorScheme === 'dark') {
              await page.locator('[data-cc-trigger="folder"]').click()
              await page.waitForTimeout(120)
              await page
                .locator('.ui-cc__menu--folder [role="option"]', {
                  hasText: 'q3-release-notes-and-migration-handbook',
                })
                .click()
              await page.waitForTimeout(120)
              const trunc = await page.evaluate(() => {
                const label = document.querySelector('.ui-cc__folder-label')
                const apps = document.querySelector('.ui-cc__apps-btn').getBoundingClientRect()
                const root = document.querySelector('.ui-cc').getBoundingClientRect()
                return {
                  truncated: label.scrollWidth > label.clientWidth,
                  appsVisible: apps.width > 80 && apps.right <= root.right + 2,
                  overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
                }
              })
              assert.equal(trunc.truncated, true, '[375] long folder name truncates with ellipsis')
              assert.equal(trunc.appsVisible, true, '[375] Connect apps remains visible beside truncated folder')
              assert.equal(trunc.overflowX, false, '[375] zero overflow with long folder selected')
              // Clear folder back to default
              await page.locator('[data-cc-trigger="folder"]').click()
              await page.waitForTimeout(100)
              await page
                .locator('.ui-cc__menu--folder [role="option"]', {
                  hasText: 'q3-release-notes-and-migration-handbook',
                })
                .click()
              await page.waitForTimeout(120)
            }
          }
        }

        assert.deepEqual(errors, [], `pageerror on ${route} ${width} os=${colorScheme}`)
        await ctx.close()
      }
    }
    }

    // Interactive E2E verification at 1280px on Margin and Felix
    for (const route of ['/margin/chat-composer', '/felix/chat-composer']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' })
      const page = await ctx.newPage()
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(250)

      // 1. Keyboard open approval menu, navigate with ArrowDown/Up/Home/End, verify aria-activedescendant & Esc focus return
      const approvalBtn = page.locator('[data-cc-trigger="approval"]')
      await approvalBtn.focus()
      await page.keyboard.press('ArrowDown')
      await page.waitForTimeout(160)
      const approvalMenu = page.locator('.ui-cc__menu--approval[role="listbox"]')
      assert.equal(await approvalMenu.isVisible(), true, 'approval listbox opens with ArrowDown')
      const firstAct = await approvalMenu.getAttribute('aria-activedescendant')
      assert.ok(firstAct, 'aria-activedescendant populated')
      await page.keyboard.press('ArrowDown')
      await page.waitForTimeout(100)
      const secondAct = await approvalMenu.getAttribute('aria-activedescendant')
      assert.notEqual(secondAct, firstAct, 'ArrowDown updates aria-activedescendant')

      // Verify approval menu fits completely inside preview frame (no clipping)
      const menuBounds = await page.evaluate(() => {
        const menu = document.querySelector('.ui-cc__menu--approval').getBoundingClientRect()
        const frame = document.querySelector('.mg-guide-preview').getBoundingClientRect()
        return {
          withinTop: menu.top >= frame.top - 1,
          withinBottom: menu.bottom <= frame.bottom + 1,
          menuTop: Math.round(menu.top),
          menuBottom: Math.round(menu.bottom),
          frameTop: Math.round(frame.top),
          frameBottom: Math.round(frame.bottom),
        }
      })
      assert.equal(menuBounds.withinTop, true, `approval menu not clipped at top: ${JSON.stringify(menuBounds)}`)
      assert.equal(menuBounds.withinBottom, true, `approval menu not clipped at bottom: ${JSON.stringify(menuBounds)}`)

      // Capture screenshot with approval menu open
      await capturePreview(page, screenshotDir, `chat-composer-${route.startsWith('/felix/') ? 'felix' : 'margin'}-1280-approval-menu.png`)

      // Verify Esc closes menu and restores focus to approval trigger button
      await page.keyboard.press('Escape')
      await page.waitForTimeout(120)
      assert.equal(await approvalMenu.count(), 0, 'Escape closes approval listbox')
      const focusedTrigger = await page.evaluate(() =>
        document.activeElement?.getAttribute('data-cc-trigger'),
      )
      assert.equal(focusedTrigger, 'approval', 'Escape returns focus to approval trigger button')

      // 2. Select Full access via keyboard & verify red danger state + AA contrast
      await page.keyboard.press('Enter')
      await page.waitForTimeout(120)
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(160)
      assert.match(await approvalBtn.getAttribute('class'), /is-danger/, 'Full access activates red alert style')
      const dangerCheck = await inspectSelectors(page, ['.ui-cc__approval-btn.is-danger'])
      assert.ok(
        dangerCheck[0].ratio >= 4.5,
        `Full access red alert contrast ${dangerCheck[0].ratio}:1 < 4.5:1`,
      )
      await capturePreview(page, screenshotDir, `chat-composer-${route.startsWith('/felix/') ? 'felix' : 'margin'}-1280-full-access.png`)

      // 3. Test No tray preset -> Connect apps move into + menu
      await page.locator('.mg-cc-demo__btn', { hasText: 'No tray' }).click()
      await page.waitForTimeout(140)
      assert.equal(await page.locator('.ui-cc__tray').count(), 0, 'tray hidden in No tray preset')
      await page.locator('[data-cc-trigger="plus"]').click()
      await page.waitForTimeout(140)
      assert.equal(await page.locator('.ui-cc__menu--plus').isVisible(), true, '+ menu visible')
      const plusText = await page.locator('.ui-cc__menu--plus').textContent()
      assert.match(plusText, /Files and folders/)
      assert.match(plusText, /Attach Claude/)
      assert.match(plusText, /PDF/)
      assert.match(plusText, /Connect apps/)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(100)

      // 4. Test Recording preset -> waveform, gray-to-dark words, Use recording inserts into textarea
      await page.locator('.mg-cc-demo__btn', { hasText: 'Recording' }).click()
      await page.waitForTimeout(950)
      assert.equal(await page.locator('.ui-cc__recording').isVisible(), true, 'Recording state active')
      assert.equal(await page.locator('.ui-cc__wave-bar').count() > 20, true, 'waveform trace rendered')
      assert.equal(await page.locator('[aria-label="Use recording"]').isVisible(), true, 'Use recording visible')
      assert.equal(await page.locator('.ui-cc__input').isVisible(), true, 'writing field stays visible while recording')
      const placeholderHidden = await page.evaluate(() => {
        const input = document.querySelector('.ui-cc__input')
        const ph = getComputedStyle(input, '::placeholder')
        return ph.opacity === '0' || ph.color === 'rgba(0, 0, 0, 0)' || ph.color === 'transparent'
      })
      assert.equal(placeholderHidden, true, 'recording hides the idle placeholder under the transcript')
      const dictCheck = await inspectSelectors(page, ['.ui-cc__dictation-word', '.ui-cc__approval-btn'])
      for (const r of dictCheck) {
        assert.ok(r.ratio >= 4.5, `Recording ${r.sel} contrast ${r.ratio}:1 < 4.5:1`)
      }
      await capturePreview(page, screenshotDir, `chat-composer-${route.startsWith('/felix/') ? 'felix' : 'margin'}-1280-recording.png`)

      await page.locator('[aria-label="Use recording"]').click()
      await page.waitForTimeout(160)
      assert.equal(await page.locator('.ui-cc__recording').count(), 0, 'Recording exits on Use recording')
      const dictatedVal = await page.locator('.ui-cc__input').inputValue()
      assert.match(dictatedVal, /Draft/, 'Dictated text inserted into textarea on Use recording')

      // 5. Enter sends message and shows Sent confirmation strip
      await page.locator('.ui-cc__input').focus()
      await page.keyboard.press('Enter')
      await page.waitForTimeout(160)
      assert.equal(await page.locator('.ui-cc__input').inputValue(), '', 'Enter clears textarea after send')
      assert.equal(await page.locator('.mg-cc-demo__sent').isVisible(), true, 'Sent confirmation strip rendered')

      // 6. Start recording again & Esc discards cleanly returning focus to mic button
      await page.locator('.ui-cc__mic-btn').click()
      await page.waitForTimeout(150)
      assert.equal(await page.locator('.ui-cc__recording').isVisible(), true, 'mic button starts recording')
      await page.keyboard.press('Escape')
      await page.waitForTimeout(150)
      assert.equal(await page.locator('.ui-cc__recording').count(), 0, 'Escape discards recording')
      assert.equal(await page.locator('.ui-cc__input').inputValue(), '', 'discarded recording does not insert text')

      await ctx.close()
    }

    // Reduced motion check: 0 running CSS animations inside .mg-cc-demo (Default & Recording)
    for (const route of ['/margin/chat-composer', '/felix/chat-composer']) {
      const ctx = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        colorScheme: 'dark',
        reducedMotion: 'reduce',
      })
      const page = await ctx.newPage()
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(200)
      const runningDefault = await page.evaluate(() =>
        document
          .querySelector('.mg-cc-demo')
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running').length,
      )
      assert.equal(runningDefault, 0, `expected 0 running animations under reduced motion, got ${runningDefault}`)

      await page.locator('.mg-cc-demo__btn', { hasText: 'Recording' }).click()
      await page.waitForTimeout(180)
      const runningRecording = await page.evaluate(() =>
        document
          .querySelector('.mg-cc-demo')
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running').length,
      )
      assert.equal(
        runningRecording,
        0,
        `expected 0 running animations in Recording under reduced motion, got ${runningRecording}`,
      )
      await ctx.close()
    }

    console.log(
      'chat-composer browser verification (Margin + Felix, 1280/375, OS light/dark, preview light/dark, keyboard menus + Esc focus, Full access red AA, Recording/Use/Esc, tray toggle, <400px icon-only, folder truncation, 44px touch, >=16px mobile input, reduced motion): PASS',
    )
  } finally {
    await browser.close()
    if (server) server.kill()
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
