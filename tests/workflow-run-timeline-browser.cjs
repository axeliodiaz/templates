// Browser regression test for Margin Workflow Run Timeline (affectUI Gantt anatomy):
// time axis (days/hours/dashed gridlines), now pill + line, staggered floating run tracks,
// hatched elapsed fill + empty pending track, dashed approvals, Upcoming lane, footer legend + range,
// no table / no demo button toolbar, hover/keyboard tooltip, AA contrast, OS dark-mode isolation,
// mobile 375px horizontal scroll & >= 44px touch targets, reduced motion, and Margin regressions.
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
      }
    })
  }, selectors)
}

async function main() {
  let server
  let baseUrl = process.env.BASE_URL
  if (!baseUrl) {
    const port = process.env.WRTC_TEST_PORT || '4179'
    baseUrl = `http://127.0.0.1:${port}`
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    const ready = await waitForUrl(`${baseUrl}/margin/workflow-run-timeline`)
    assert.ok(ready, `vitepress preview failed to start on ${baseUrl}`)
  }

  const screenshotDir = process.env.SCREENSHOT_DIR
  if (screenshotDir) fs.mkdirSync(screenshotDir, { recursive: true })

  const browser = await chromium.launch({ executablePath: pickChrome() })
  try {
    const checkSelectors = [
      '.ui-wrtc__day',
      '.ui-wrtc__hour:not([data-covered])',
      '.ui-wrtc__chip--now',
      '.ui-wrtc__id',
      '.ui-wrtc__subject',
      '.ui-wrtc__flag[data-status="needs-you"]',
      '.ui-wrtc__phase[data-status="done"] .ui-wrtc__name',
      '.ui-wrtc__phase[data-status="running"] .ui-wrtc__name',
      '.ui-wrtc__phase[data-status="needs-you"] .ui-wrtc__name',
      '.ui-wrtc__legend .ui-wrtc__key',
      '.ui-wrtc__dates',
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

        await page.goto(`${baseUrl}/margin/workflow-run-timeline`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(450)

        for (const previewMode of ['light', 'dark']) {
          if (previewMode === 'dark') {
            await page.locator('.mg-guide-toggle', { hasText: /Dark preview/i }).click()
            await page.waitForTimeout(300)
          }

          const state = await page.evaluate(() => {
            const demo = document.querySelector('.mg-wrtc-demo')
            const wrtc = document.querySelector('.ui-wrtc')
            const scroll = document.querySelector('.ui-wrtc__scroll')
            const axis = document.querySelector('.ui-wrtc__axis')
            const cs = getComputedStyle(demo)
            const days = [...document.querySelectorAll('.ui-wrtc__day')].map((e) => e.textContent.trim().toUpperCase())
            const hours = [...document.querySelectorAll('.ui-wrtc__hour')].map((e) => e.textContent.trim())
            const nowText = document.querySelector('.ui-wrtc__chip--now')?.textContent.trim()
            const nowLines = document.querySelectorAll('.ui-wrtc__now').length
            const gridLines = document.querySelectorAll('.ui-wrtc__body .ui-wrtc__grid').length
            const runs = [...document.querySelectorAll('.ui-wrtc__run')].map((li) => ({
              id: li.querySelector('.ui-wrtc__id')?.textContent.trim(),
              subject: li.querySelector('.ui-wrtc__subject')?.textContent.trim(),
              flag: li.querySelector('.ui-wrtc__flag')?.textContent.trim() || null,
              status: li.getAttribute('data-status'),
              top: parseFloat(getComputedStyle(li).top),
              hasFill: Boolean(li.querySelector('.ui-wrtc__fill')),
            }))
            const legend = [...document.querySelectorAll('.ui-wrtc__legend .ui-wrtc__key')].map((e) => e.textContent.trim())
            const dates = document.querySelector('.ui-wrtc__dates')?.textContent.trim()
            const hasTable = Boolean(wrtc.querySelector('table, .ui-wrtc__axis-rail, .ui-wrtc__meta'))
            const hasLegacyControls = Boolean(demo.querySelector('.mg-wrtc-demo__controls, .mg-wrtc-demo__bar'))

            return {
              ownBg: cs.backgroundColor,
              colorScheme: cs.colorScheme,
              overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
              scrollWidth: scroll.scrollWidth,
              clientWidth: scroll.clientWidth,
              axisSticky: getComputedStyle(axis).position === 'sticky',
              days,
              hoursCount: hours.length,
              nowText,
              nowLines,
              gridLines,
              runs,
              legend,
              dates,
              hasTable,
              hasLegacyControls,
            }
          })

          // OS dark-mode isolation & transparent demo shell
          assert.equal(
            state.ownBg,
            'rgba(0, 0, 0, 0)',
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-wrtc-demo must stay transparent, got ${state.ownBg}`,
          )
          assert.equal(
            state.colorScheme,
            previewMode,
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-wrtc-demo color-scheme should match preview`,
          )
          assert.equal(
            state.overflowX,
            false,
            `[${width} os=${colorScheme} preview=${previewMode}] no horizontal page overflow`,
          )

          // New affectUI Gantt anatomy assertions
          assert.equal(state.hasTable, false, 'no RUN/STATUS table structure')
          assert.equal(state.hasLegacyControls, false, 'no 36h/6h/Advance/Reset button bar')
          assert.equal(state.axisSticky, true, 'time axis is sticky')
          assert.deepEqual(state.days, ['MON 14', 'TUE 15', 'WED 16', 'THU 17'], 'axis day labels')
          assert.ok(state.hoursCount >= 9, 'axis hour ticks present')
          assert.equal(state.nowText, '02:34', 'now pill shows 02:34')
          assert.equal(state.nowLines, 2, 'now line spans axis and body')
          assert.ok(state.gridLines >= 5, 'dashed vertical gridlines span body')
          assert.equal(state.runs.length, 5, '5 staggered run lanes')
          for (let i = 1; i < state.runs.length; i++) {
            assert.ok(state.runs[i].top > state.runs[i - 1].top, 'lanes stagger vertically')
          }
          assert.equal(state.runs[0].id, '#1281')
          assert.equal(state.runs[0].subject, 'Northwind')
          assert.equal(state.runs[1].id, '#1282')
          assert.equal(state.runs[1].subject, 'Helix Labs')
          assert.equal(state.runs[2].id, '#1283')
          assert.equal(state.runs[2].flag, 'Needs you')
          assert.equal(state.runs[3].id, '#1284')
          assert.equal(state.runs[3].flag, 'Needs you')
          assert.equal(state.runs[4].id, 'Upcoming')
          assert.equal(state.runs[4].subject, '12 leads')
          assert.equal(state.runs[4].status, 'scheduled')
          assert.equal(state.runs[4].hasFill, false, 'Upcoming lane has dashed placeholder, no fill')
          assert.deepEqual(
            state.legend,
            ['Lookup', 'Agent', 'Approval', 'Send', 'Waiting for reply', 'CRM'],
            'legend displays all 6 phase kinds in order',
          )
          assert.equal(state.dates, 'Dec 14 – Dec 17', 'footer range shows Dec 14 – Dec 17')

          // Desktop 1280 fits the full 4-day chart cleanly; mobile 375 scrolls horizontally inside card
          if (width === 1280) {
            assert.ok(
              state.scrollWidth <= state.clientWidth + 2,
              `[1280] full 4-day chart should fit without horizontal clipping (${state.scrollWidth} <= ${state.clientWidth})`,
            )
          }
          if (width === 375) {
            assert.ok(
              state.scrollWidth > state.clientWidth + 100,
              `[375] chart should scroll horizontally inside card (${state.scrollWidth} > ${state.clientWidth})`,
            )
          }

          // AA Contrast checks across every key text/chip/label selector
          const results = await inspectSelectors(page, checkSelectors)
          for (const r of results) {
            assert.ok(!r.missing, `missing selector ${r.sel}`)
            assert.ok(
              r.ratio >= 4.5,
              `[${width} os=${colorScheme} preview=${previewMode}] ${r.sel} contrast ${r.ratio}:1 < 4.5:1 (fg=${r.color} bg=rgb(${r.effectiveBg.join(',')}))`,
            )
            // Ensure light preview card never darkens under OS dark mode
            if (previewMode === 'light' && ['.ui-wrtc__day', '.ui-wrtc__id', '.ui-wrtc__dates'].includes(r.sel)) {
              const avg = (r.effectiveBg[0] + r.effectiveBg[1] + r.effectiveBg[2]) / 3
              assert.ok(
                avg > 220,
                `[${width} os=${colorScheme} preview=light] ${r.sel} effective bg must be light, got rgb(${r.effectiveBg.join(',')})`,
              )
            }
          }

          // Mobile touch targets >= 44px on every track button
          if (width <= 640) {
            const tracks = await page.locator('.ui-wrtc__track').all()
            assert.equal(tracks.length, 5, 'expected 5 run track buttons')
            for (const btn of tracks) {
              const box = await btn.boundingBox()
              assert.ok(
                box && box.height >= 44 && box.width >= 44,
                `[${width} preview=${previewMode}] track touch target < 44px: ${JSON.stringify(box)}`,
              )
            }
          }

          // Keyboard focus-visible ring + floating tooltip card + Escape dismiss
          if (width === 1280 && colorScheme === 'dark') {
            const firstTrack = page.locator('.ui-wrtc__track').nth(2) // #1283 Vela Freight
            await firstTrack.focus()
            await page.waitForTimeout(180)
            const focusCheck = await page.evaluate(() => {
              const active = document.activeElement
              const tipId = active?.getAttribute('aria-describedby')
              const tip = tipId ? document.getElementById(tipId) : null
              const band = document.querySelector('.ui-wrtc__body .ui-wrtc__band')
              const faded = document.querySelectorAll('.ui-wrtc__run[data-fade="true"]').length
              return {
                outlineWidth: parseFloat(getComputedStyle(active).outlineWidth),
                hasTip: Boolean(tip && tip.getAttribute('role') === 'tooltip'),
                tipText: tip?.textContent || '',
                hasBand: Boolean(band),
                faded,
              }
            })
            assert.ok(focusCheck.outlineWidth >= 2, `expected >= 2px focus outline on track button, got ${focusCheck.outlineWidth}px`)
            assert.equal(focusCheck.hasTip, true, 'floating role="tooltip" card appears on focus')
            assert.match(focusCheck.tipText, /Vela Freight/, 'tooltip shows focused run subject')
            assert.equal(focusCheck.hasBand, true, 'focused run shades its span band')
            assert.equal(focusCheck.faded, 4, 'other 4 lanes dim when one run is focused')

            // Check tooltip text contrast AND full visibility of every phase row
            const tipItemsOpacity = await page.evaluate(() =>
              [...document.querySelectorAll('.ui-wrtc__tip-item')].map((el) => parseFloat(getComputedStyle(el).opacity)),
            )
            assert.ok(tipItemsOpacity.length === 3 && tipItemsOpacity.every((o) => o >= 0.99), `all tooltip rows must be fully visible, got ${JSON.stringify(tipItemsOpacity)}`)

            const tipContrast = await inspectSelectors(page, [
              '.ui-wrtc__tip-title',
              '.ui-wrtc__tip-name',
              '.ui-wrtc__tip-note',
              '.ui-wrtc__pill',
            ])
            for (const r of tipContrast) {
              assert.ok(!r.missing, `missing tooltip selector ${r.sel}`)
              assert.ok(
                r.ratio >= 4.5,
                `[tooltip preview=${previewMode}] ${r.sel} contrast ${r.ratio}:1 < 4.5:1 (fg=${r.color} bg=rgb(${r.effectiveBg.join(',')}))`,
              )
            }

            await page.keyboard.press('Escape')
            await page.waitForTimeout(100)
            const tipAfterEsc = await page.locator('.ui-wrtc__tip[role="tooltip"]').count()
            assert.equal(tipAfterEsc, 0, 'Escape dismisses tooltip card')
            await page.evaluate(() => document.activeElement?.blur())
            await page.waitForTimeout(120)
          }

          if (screenshotDir && colorScheme === 'dark') {
            const cssTag = await page.addStyleTag({
              content: '.VPNav,.VPLocalNav,.tpl-theme-toggle{visibility:hidden!important}',
            })
            const preview = page.locator('.mg-guide-preview').first()
            await preview.scrollIntoViewIfNeeded()
            await page.waitForTimeout(150)
            await preview.screenshot({
              path: path.join(screenshotDir, `wrtc-${width}-${previewMode}.png`),
            })
            await cssTag.evaluate((el) => el.remove())
          }
        }

        assert.deepEqual(errors, [], `pageerror on ${width} os=${colorScheme}`)
        await ctx.close()
      }
    }

    // Reduced motion check: no running CSS animations inside .mg-wrtc-demo
    {
      const ctx = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        colorScheme: 'dark',
        reducedMotion: 'reduce',
      })
      const page = await ctx.newPage()
      await page.goto(`${baseUrl}/margin/workflow-run-timeline`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(200)
      const runningAnimations = await page.evaluate(() =>
        document
          .querySelector('.mg-wrtc-demo')
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running').length,
      )
      assert.equal(runningAnimations, 0, `expected 0 running animations under reduced motion, got ${runningAnimations}`)
      await ctx.close()
    }

    // Regression spot-check across other Margin pages under OS dark mode
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' })
      const page = await ctx.newPage()
      for (const route of [
        '/margin/',
        '/margin/components/button',
        '/margin/components/alerts',
        '/margin/forms/select',
        '/margin/agent-flame-graph',
        '/margin/examples/workflow-ops',
      ]) {
        await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(150)
        const check = await page.evaluate(() => {
          const previewShells = [...document.querySelectorAll('.mg-guide-preview .mg-guide-frame > .b2-bs6.b2-margin')]
          return {
            overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
            shells: previewShells.map((el) => ({
              bg: getComputedStyle(el).backgroundColor,
              colorScheme: getComputedStyle(el).colorScheme,
            })),
          }
        })
        assert.equal(check.overflowX, false, `horizontal overflow on ${route}`)
        for (const s of check.shells) {
          assert.equal(s.bg, 'rgba(0, 0, 0, 0)', `${route} preview .b2-bs6.b2-margin bg should be transparent, got ${s.bg}`)
          assert.equal(s.colorScheme, 'light', `${route} light preview color-scheme should be light, got ${s.colorScheme}`)
        }
      }
      await ctx.close()
    }

    console.log('workflow-run-timeline browser verification (affectUI Gantt anatomy, 1280/375, OS light/dark, preview light/dark, AA contrast, 44px touch, keyboard tooltip, reduced motion, Margin regressions): PASS')
  } finally {
    await browser.close()
    if (server) server.kill()
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
