// Browser regression test for Margin Workflow Run Timeline header, controls, contrast,
// OS dark-mode isolation, mobile touch targets, reduced motion, and shared Margin preview surfaces.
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
      '.mg-wrtc-demo__eyebrow',
      '.mg-wrtc-demo__heading h3',
      '.mg-wrtc-demo__subtitle',
      '.mg-wrtc-demo__controls button[aria-pressed="true"]',
      '.mg-wrtc-demo__controls button:nth-child(2)',
      '.mg-wrtc-demo__status',
      '.ui-wrtc__range-text',
      '.ui-wrtc__shift-btn',
      '.ui-wrtc__run-label',
      '.ui-wrtc__run-subject',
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
        await page.waitForTimeout(250)

        for (const previewMode of ['light', 'dark']) {
          if (previewMode === 'dark') {
            await page.locator('.mg-guide-toggle', { hasText: /Dark preview/i }).click()
            await page.waitForTimeout(250)
          }

          const demoState = await page.evaluate(() => {
            const demo = document.querySelector('.mg-wrtc-demo')
            const cs = getComputedStyle(demo)
            return {
              ownBg: cs.backgroundColor,
              colorScheme: cs.colorScheme,
              overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
            }
          })

          assert.equal(
            demoState.ownBg,
            'rgba(0, 0, 0, 0)',
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-wrtc-demo must stay transparent, got ${demoState.ownBg}`,
          )
          assert.equal(
            demoState.colorScheme,
            previewMode,
            `[${width} os=${colorScheme} preview=${previewMode}] .mg-wrtc-demo color-scheme should match preview`,
          )
          assert.equal(
            demoState.overflowX,
            false,
            `[${width} os=${colorScheme} preview=${previewMode}] no horizontal page overflow`,
          )

          const results = await inspectSelectors(page, checkSelectors)
          for (const r of results) {
            assert.ok(!r.missing, `missing selector ${r.sel}`)
            assert.ok(
              r.ratio >= 4.5,
              `[${width} os=${colorScheme} preview=${previewMode}] ${r.sel} contrast ${r.ratio}:1 < 4.5:1 (fg=${r.color} bg=rgb(${r.effectiveBg.join(',')}))`,
            )
            // Ensure light preview header never sits on a dark background (even under OS dark mode)
            if (
              previewMode === 'light' &&
              ['.mg-wrtc-demo__eyebrow', '.mg-wrtc-demo__heading h3', '.mg-wrtc-demo__subtitle'].includes(r.sel)
            ) {
              const avg = (r.effectiveBg[0] + r.effectiveBg[1] + r.effectiveBg[2]) / 3
              assert.ok(
                avg > 220,
                `[${width} os=${colorScheme} preview=light] ${r.sel} effective bg must be light, got rgb(${r.effectiveBg.join(',')})`,
              )
            }
          }

          // Mobile touch targets >= 44px on interactive controls
          if (width <= 640) {
            const controls = await page.locator('.mg-wrtc-demo__controls button, .ui-wrtc__shift-btn').all()
            assert.ok(controls.length >= 6, 'expected 4 demo controls + 2 shift buttons')
            for (const btn of controls) {
              const box = await btn.boundingBox()
              assert.ok(
                box && box.height >= 44 && box.width >= 44,
                `[${width} preview=${previewMode}] touch target < 44px: ${JSON.stringify(box)}`,
              )
            }
          }

          // Focus-visible ring on demo control button
          if (width === 1280 && colorScheme === 'dark') {
            const btn = page.locator('.mg-wrtc-demo__controls button').first()
            await btn.focus()
            await page.keyboard.press('Tab')
            const outlineWidth = await page.evaluate(() => parseFloat(getComputedStyle(document.activeElement).outlineWidth))
            assert.ok(outlineWidth >= 2, `expected >= 2px focus outline on control button, got ${outlineWidth}px`)
            await page.evaluate(() => document.activeElement?.blur())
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

    console.log('workflow-run-timeline browser verification (1280/375, OS light/dark, preview light/dark, AA contrast, 44px touch, reduced motion, Margin regressions): PASS')
  } finally {
    await browser.close()
    if (server) server.kill()
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
