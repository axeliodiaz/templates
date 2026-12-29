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

async function exercise(page, route, width, label, previewMode, previewDark = false) {
  await page.goto(route, { waitUntil: 'networkidle' })
  await page.waitForSelector('.ui-ags', { timeout: 30000 })
  if (previewDark && route.includes('/margin/')) {
    const toggle = page.locator('.mg-guide-toggle', { hasText: /Dark preview/i })
    if (await toggle.count()) {
      await toggle.click()
      await page.waitForTimeout(250)
    }
  }
  if (previewDark && route.includes('/felix/')) {
    await page.evaluate(() => document.documentElement.classList.add('felix-dark'))
    const toggle = page.locator('.mg-guide-toggle', { hasText: /Dark preview/i })
    if (await toggle.count()) {
      const pressed = await page.locator('.mg-guide-preview').evaluate((el) => el.classList.contains('lab-dark'))
      if (!pressed) await toggle.click()
      await page.waitForTimeout(250)
    }
  }
  await page.waitForTimeout(400)

  const state = await page.evaluate(() => {
    const root = document.querySelector('.ui-ags')
    const input = document.querySelector('.ui-ags input, .ui-ags textarea')
    const btn = document.querySelector('.ui-ags-primary, .ui-ags-card, .ui-ags-row, .ui-ags-skill__open')
    return {
      overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
      btnH: btn ? btn.getBoundingClientRect().height : 0,
      inputFont: input ? parseFloat(getComputedStyle(input).fontSize) : 16,
      cards: document.querySelectorAll('.ui-ags-card, .ui-ags-row, .ui-ags-skill').length,
    }
  })
  assert.equal(state.overflowX, false, `${label} no horizontal overflow`)
  assert.ok(state.cards >= 3, `${label} rendered items`)
  if (width <= 375) {
    assert.ok(state.btnH >= 44, `${label} touch target ${state.btnH}`)
  }

  const shotDirEarly = process.env.SCREENSHOT_DIR
  if (shotDirEarly) {
    fs.mkdirSync(shotDirEarly, { recursive: true })
    const slug = route.includes('/felix/') ? 'felix' : 'margin'
    const screen = route.includes('agent-tasks') ? 'agent-tasks' : route.includes('agent-skills') ? 'agent-skills' : 'agents'
    await page.locator('.ui-ags').scrollIntoViewIfNeeded()
    await page.screenshot({
      path: path.join(shotDirEarly, `${screen}-${slug}-${width}-${previewMode}.png`),
      fullPage: false,
    })
  }

  if (route.includes('agents')) {
    await page.locator('.ui-ags-card').nth(1).click()
    await page.waitForTimeout(150)
    assert.match(await page.locator('.ui-ags-detail h2').innerText(), /Reviewer|Writer|Ops|Builder/)
    await page.locator('.ui-ags-tab', { hasText: 'Working' }).click()
    assert.ok((await page.locator('.ui-ags-card').count()) <= 3)
  } else if (route.includes('agent-tasks') || route.includes('/tasks')) {
    await page.locator('.ui-ags-row').nth(1).click()
    await page.locator('.ui-ags-tab', { hasText: 'Done' }).click()
    assert.ok((await page.locator('.ui-ags-row').count()) >= 1)
  } else {
    await page.locator('.ui-ags-tab', { hasText: 'Writing' }).click()
    await page.locator('.ui-ags-switch').first().click()
  }

  await page.locator('.ui-ags').focus()
  await page.keyboard.press('j')

}

async function main() {
  const port = process.env.AGS_TEST_PORT || '4187'
  const baseUrl = process.env.BASE_URL || `http://127.0.0.1:${port}`
  let server
  if (!process.env.BASE_URL) {
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    const ready = await waitForUrl(`${baseUrl}/margin/examples/agents`)
    assert.ok(ready, 'vitepress preview failed')
  }

  const browser = await chromium.launch({ executablePath: pickChrome() })
  const routes = [
    `${baseUrl}/margin/examples/agents`,
    `${baseUrl}/margin/examples/agent-tasks`,
    `${baseUrl}/margin/examples/agent-skills`,
    `${baseUrl}/felix/agents`,
    `${baseUrl}/felix/agent-tasks`,
    `${baseUrl}/felix/agent-skills`,
  ]
  try {
    for (const route of routes) {
      for (const width of [1280, 375]) {
        for (const previewDark of [false, true]) {
          const ctx = await browser.newContext({ viewport: { width, height: 900 } })
          const page = await ctx.newPage()
          if (previewDark && route.includes('/felix/')) {
            await page.addInitScript(() => {
              localStorage.setItem('felix-theme', 'dark')
              document.documentElement.classList.add('felix-dark')
            })
          }
          await exercise(page, route, width, `${route} ${width} ${previewDark ? 'dark' : 'light'}`, previewDark ? 'dark' : 'light', previewDark)
          await ctx.close()
        }
      }
    }

    const rmCtx = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: 'reduce',
    })
    const rmPage = await rmCtx.newPage()
    await rmPage.goto(`${baseUrl}/margin/examples/agents`, { waitUntil: 'networkidle' })
    await rmPage.waitForSelector('.ui-ags-chart__bar')
    const anim = await rmPage.evaluate(() => getComputedStyle(document.querySelector('.ui-ags-chart__bar')).animationName)
    assert.equal(anim, 'none', 'reduced motion disables chart animation')
    await rmCtx.close()

    console.log('agent-screens-browser: PASS')
  } finally {
    await browser.close()
    if (server) server.kill('SIGTERM')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
