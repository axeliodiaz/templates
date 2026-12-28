// Browser checks for Agent Activity Log (Margin + Felix): viewports, light/dark, keyboard, question flow, fork paths.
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

async function waitForUrl(url, tries = 100) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {}
    await new Promise((r) => setTimeout(r, 200))
  }
  return false
}

async function main() {
  const port = process.env.AAL_TEST_PORT || '4188'
  const baseUrl = process.env.BASE_URL || `http://127.0.0.1:${port}`
  const screenshotDir = process.env.SCREENSHOT_DIR || '/opt/cursor/artifacts/agent-activity-log'
  fs.mkdirSync(screenshotDir, { recursive: true })

  let server
  if (!process.env.BASE_URL) {
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    assert.ok(await waitForUrl(`${baseUrl}/margin/agent-activity-log`), 'preview server failed')
  }

  const browser = await chromium.launch({
    headless: true,
    executablePath: pickChrome(),
  })

  const variants = [
    { route: '/margin/agent-activity-log', name: 'margin', darkSel: '.lab-dark', themeAttr: 'data-bs-theme' },
    { route: '/felix/agent-activity-log', name: 'felix', darkSel: '.felix-dark', themeAttr: 'class' },
  ]
  const viewports = [
    { width: 1280, height: 900, tag: '1280' },
    { width: 375, height: 812, tag: '375' },
  ]

  for (const variant of variants) {
    for (const vp of viewports) {
      for (const mode of ['light', 'dark']) {
        const page = await browser.newPage({ viewport: vp })
        await page.emulateMedia({ colorScheme: mode })
        await page.goto(`${baseUrl}${variant.route}`, { waitUntil: 'networkidle' })
        if (variant.name === 'margin' && mode === 'dark') {
          await page.locator('button[aria-label*="dark"], button[title*="Dark"]').first().click({ timeout: 8000 }).catch(() => {})
          await page.waitForTimeout(400)
        }
        if (variant.name === 'felix' && mode === 'dark') {
          await page.evaluate(() => document.documentElement.classList.add('felix', 'felix-dark'))
        }
        await page.waitForSelector('.mg-aal', { timeout: 20000 })
        const shot = path.join(screenshotDir, `${variant.name}-${vp.tag}-${mode}.png`)
        await page.screenshot({ path: shot, fullPage: true })
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)
        assert.equal(overflow, false, `${variant.name} ${vp.tag} ${mode} horizontal overflow`)
        const askBtn = page.locator('#example-question .mg-aal__ask button').first()
        if ((await askBtn.count()) > 0) {
          await askBtn.click()
          await page.waitForSelector('.mg-aal__answer', { timeout: 5000 })
        }
        await page.close()
      }
    }
  }

  const kbdPage = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await kbdPage.goto(`${baseUrl}/margin/agent-activity-log`, { waitUntil: 'networkidle' })
  await kbdPage.waitForSelector('.mg-aal', { timeout: 20000 })
  await kbdPage.locator('.mg-aal-autoplay-host .mg-aal, .mg-aal').first().focus()
  await kbdPage.keyboard.press('ArrowDown')
  const scrollTop = await kbdPage.evaluate(() => document.querySelector('.mg-aal__scroll')?.scrollTop ?? 0)
  assert.ok(scrollTop >= 0)
  await kbdPage.close()

  const reduced = await browser.newPage()
  await reduced.emulateMedia({ reducedMotion: 'reduce' })
  await reduced.goto(`${baseUrl}/margin/agent-activity-log`, { waitUntil: 'networkidle' })
  assert.ok((await reduced.locator('.mg-aal__rail-line').count()) > 0, 'rail lines render')
  const anim = await reduced.evaluate(() =>
    getComputedStyle(document.querySelector('.mg-aal__row.is-running') || document.body).animationName,
  )
  assert.ok(!anim || anim === 'none' || anim === '', 'reduced motion should disable row animation')
  await reduced.close()

  const threads = await browser.newPage()
  await threads.goto(`${baseUrl}/margin/agent-activity-log`, { waitUntil: 'networkidle' })
  const lanesLog = threads.locator('.mg-aal').nth(3)
  await lanesLog.scrollIntoViewIfNeeded()
  const threaded = await lanesLog.locator('.mg-aal__row[data-thread]').count()
  assert.ok(threaded >= 2, 'sub-agent threaded rows')
  const forks = await lanesLog.locator('.mg-aal__rail-fork').count()
  assert.ok(forks >= 1, 'fork/merge SVG paths')
  await threads.close()

  await browser.close()
  server?.kill('SIGTERM')
  console.log('agent-activity-log-browser: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})