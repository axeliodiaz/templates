const { chromium } = require('playwright')
const { spawn } = require('node:child_process')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const out = path.join(root, '.artifacts/agent-flame-graph')
fs.mkdirSync(out, { recursive: true })

const artifactDir = '/opt/cursor/artifacts'
if (fs.existsSync(artifactDir) || fs.existsSync('/opt/cursor')) {
  fs.mkdirSync(artifactDir, { recursive: true })
}

const chromeCandidates = [
  process.env.CHROME_PATH,
  '/usr/local/bin/google-chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean)

const executablePath = chromeCandidates.find((p) => fs.existsSync(p))

;(async () => {
  let browser
  const port = 4393
  const server = spawn(
    path.join(root, 'node_modules/.bin/vitepress'),
    ['preview', root, '--host', '127.0.0.1', '--port', String(port)],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  )
  const log = fs.createWriteStream(path.join(out, 'server.log'))
  server.stdout.pipe(log)
  server.stderr.pipe(log)

  try {
    for (let i = 0; i < 120; i++) {
      try {
        if ((await fetch(`http://127.0.0.1:${port}/margin/agent-flame-graph`)).ok) break
      } catch {}
      await new Promise((r) => setTimeout(r, 250))
      if (i === 119) throw new Error('VitePress preview server failed to start')
    }

    browser = await chromium.launch({
      ...(executablePath ? { executablePath } : {}),
      args: ['--no-sandbox'],
    })

    // 1. DESKTOP (1440x900 @ 2x)
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    })
    const page = await desktopCtx.newPage()
    const errors = []
    const httpErrors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (res) => {
      if (res.status() >= 400) httpErrors.push(`${res.status()} ${res.url()}`)
    })
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.goto(`http://127.0.0.1:${port}/margin/agent-flame-graph`, {
      waitUntil: 'networkidle',
    })
    await page.evaluate(() => document.fonts.ready)

    // Sidebar placement check
    const sidebarLink = page.locator('.VPSidebar a[href="/margin/agent-flame-graph"]')
    assert.equal(await sidebarLink.count(), 1, 'Sidebar link for Agent Flame Graph should exist')
    assert.equal((await sidebarLink.textContent()).trim(), 'Agent Flame Graph')

    // Production marker check
    assert.equal(await page.locator('#mg-margin-agent-flame-graph').count(), 1)

    const card = page.locator('.mg-fg').first()
    await card.waitFor({ state: 'visible' })
    await card.scrollIntoViewIfNeeded()

    // Check zero horizontal overflow on desktop
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      'No horizontal overflow on desktop',
    )

    // Check all 10 desktop blocks visible and tooltip does not overlap any block
    const blocks = card.locator('.mg-fg__desktop .mg-fg__block')
    assert.equal(await blocks.count(), 10, '10 spans in desktop flame graph')

    const tooltip = card.locator('.mg-fg__tooltip')
    await tooltip.waitFor({ state: 'visible' })
    const tipText = await tooltip.innerText()
    assert.match(tipText, /Agent · Running/)
    assert.match(tipText, /32\.4s/)
    assert.match(tipText, /4\.1s/)
    assert.match(tipText, /13%/)
    assert.match(tipText, /41\.2K/)
    assert.match(tipText, /\$0\.74/)

    const overlapCheck = await card.evaluate((el) => {
      const tipRect = el.querySelector('.mg-fg__tooltip').getBoundingClientRect()
      const blockRects = Array.from(el.querySelectorAll('.mg-fg__desktop .mg-fg__block')).map(
        (b) => ({
          name: b.getAttribute('aria-label'),
          r: b.getBoundingClientRect(),
        }),
      )
      const overlaps = blockRects.filter(({ r }) => {
        const xOverlap = Math.min(tipRect.right, r.right) - Math.max(tipRect.left, r.left)
        const yOverlap = Math.min(tipRect.bottom, r.bottom) - Math.max(tipRect.top, r.top)
        return xOverlap > 0.5 && yOverlap > 0.5
      })
      const greenChips = Array.from(el.querySelectorAll('.mg-fg__desktop .mg-fg__block--tool')).map(
        (b) => b.getBoundingClientRect(),
      )
      const chipsOverlap =
        greenChips.length === 2 && greenChips[0].right > greenChips[1].left + 0.5
      return { overlaps, chipsOverlap, tipWidth: tipRect.width }
    })
    assert.equal(
      overlapCheck.overlaps.length,
      0,
      `Tooltip must not cover any block: ${JSON.stringify(overlapCheck.overlaps)}`,
    )
    assert.equal(overlapCheck.chipsOverlap, false, 'Tool chips must not overlap each other')

    // Capture desktop screenshots (full card & page context)
    await card.screenshot({ path: path.join(out, 'desktop-card.png') })
    await page.screenshot({ path: path.join(out, 'desktop-page.png'), fullPage: false })
    if (fs.existsSync(artifactDir)) {
      await card.screenshot({ path: path.join(artifactDir, 'agent-flame-graph-desktop.png') })
    }

    // Test interactive segmented control: Tokens & Cost
    await card.getByRole('button', { name: 'Tokens', exact: true }).click()
    assert.match(await card.locator('.mg-fg__ruler').innerText(), /20K/)
    assert.match(await card.locator('.mg-fg__desktop .mg-fg__block').first().innerText(), /41\.2K/)

    await card.getByRole('button', { name: 'Cost', exact: true }).click()
    assert.match(await card.locator('.mg-fg__ruler').innerText(), /\$0\.35/)
    assert.match(await card.locator('.mg-fg__desktop .mg-fg__block').first().innerText(), /\$0\.74/)

    await card.getByRole('button', { name: 'Time', exact: true }).click()

    // Test selecting a narrow span updates tooltip with full name and updates breadcrumb
    await card.locator('.mg-fg__desktop .mg-fg__block', { hasText: /Test/ }).click()
    assert.match(await tooltip.innerText(), /Test Runner/)
    assert.match(await card.locator('.mg-fg__crumbs').innerText(), /Test Runner/)

    // Reset via Run breadcrumb
    await card.getByRole('button', { name: 'Run', exact: true }).click()
    assert.match(await tooltip.innerText(), /Agent · Running/)

    // Test search filtering
    const searchInput = card.getByLabel('Search spans')
    await searchInput.fill('github')
    assert.equal(await card.locator('.mg-fg__desktop .mg-fg__block.is-match').count(), 1)
    assert.equal(await card.locator('.mg-fg__desktop .mg-fg__block.is-dimmed').count(), 9)
    await card.getByLabel('Clear search').click()
    assert.equal(await card.locator('.mg-fg__desktop .mg-fg__block.is-dimmed').count(), 0)

    // Test Dark preview toggle
    await page.getByRole('button', { name: /Dark preview/i }).click()
    await page.waitForTimeout(100)
    await card.screenshot({ path: path.join(out, 'desktop-dark.png') })
    await page.getByRole('button', { name: /Light preview/i }).click()

    // Test Preview / Code / Structure tabs
    await page.getByRole('tab', { name: 'Code', exact: true }).click()
    assert.match(await page.locator('.mg-example-tabs').innerText(), /<MarginAgentFlameGraph \/>/)
    await page.getByRole('tab', { name: 'Structure', exact: true }).click()
    assert.match(await page.locator('#mg-fg-structure').innerText(), /flame-graph\.json/)
    await page.getByRole('tab', { name: 'Preview', exact: true }).click()

    // 2. MOBILE (375x812 @ 2x)
    const mobileCtx = await browser.newContext({
      viewport: { width: 375, height: 812 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    })
    const mPage = await mobileCtx.newPage()
    mPage.on('pageerror', (e) => errors.push(e.message))
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await mPage.goto(`http://127.0.0.1:${port}/margin/agent-flame-graph`, {
      waitUntil: 'networkidle',
    })
    await mPage.evaluate(() => document.fonts.ready)

    const mCard = mPage.locator('.mg-fg').first()
    await mCard.waitFor({ state: 'visible' })
    await mCard.scrollIntoViewIfNeeded()

    // Zero horizontal overflow at 375px
    assert.ok(
      await mPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      'No horizontal overflow at 375px',
    )

    // Verify desktop flame view is hidden and mobile list + sheet are visible
    assert.equal(await mCard.locator('.mg-fg__desktop').isVisible(), false)
    assert.equal(await mCard.locator('.mg-fg__mobile').isVisible(), true)

    const mRows = mCard.locator('.mg-fg__list-row')
    assert.equal(await mRows.count(), 10, '10 rows in mobile indented list')

    // Verify every single full span name is present and unclipped
    const labelReport = await mCard.evaluate((el) => {
      return Array.from(el.querySelectorAll('.mg-fg__list-row')).map((row) => {
        const nameEl = row.querySelector('.mg-fg__list-name')
        const barEl = row.querySelector('.mg-fg__list-bar')
        const rowRect = row.getBoundingClientRect()
        const nameRect = nameEl.getBoundingClientRect()
        const barRect = barEl.getBoundingClientRect()
        return {
          name: nameEl.textContent.trim(),
          nameFits: nameEl.scrollWidth <= nameEl.clientWidth + 1 && nameRect.right <= rowRect.right,
          barWidth: Math.round(barRect.width),
        }
      })
    })
    for (const row of labelReport) {
      assert.ok(row.nameFits, `Mobile label clipped for ${row.name}`)
      assert.ok(row.barWidth >= 8, `Mobile bar too small for ${row.name}: ${row.barWidth}px`)
    }

    // Verify bottom sheet visible by default with Orchestrator stats
    const sheet = mCard.locator('.mg-fg__sheet')
    assert.equal(await sheet.isVisible(), true)
    const sheetText = await sheet.innerText()
    assert.match(sheetText, /Span details/)
    assert.match(sheetText, /Agent · Running/)
    assert.match(sheetText, /32\.4s/)
    assert.match(sheetText, /4\.1s/)
    assert.match(sheetText, /13%/)
    assert.match(sheetText, /41\.2K/)
    assert.match(sheetText, /\$0\.74/)

    // Capture 375px mobile screenshots (hide fixed VitePress overlay chrome for clean card capture)
    await mPage.screenshot({ path: path.join(out, 'mobile-375-page.png'), fullPage: false })
    await mPage.addStyleTag({
      content: '.VPNav,.VPLocalNav,.tpl-theme-toggle{visibility:hidden!important}',
    })
    await mCard.scrollIntoViewIfNeeded()
    await mCard.screenshot({ path: path.join(out, 'mobile-375-card.png') })
    if (fs.existsSync(artifactDir)) {
      await mCard.screenshot({ path: path.join(artifactDir, 'agent-flame-graph-mobile-375.png') })
    }

    // Test closing bottom sheet and tapping another row
    await mCard.getByLabel('Close span details').click()
    assert.equal(await sheet.count(), 0)
    await mCard.locator('.mg-fg__list-row', { hasText: 'gemini-2.5-pro' }).click()
    assert.equal(await sheet.isVisible(), true)
    const geminiSheet = await sheet.innerText()
    assert.match(geminiSheet, /gemini-2\.5-pro/)
    assert.match(geminiSheet, /4\.1s/)
    assert.match(geminiSheet, /9\.8K/)
    assert.match(geminiSheet, /\$0\.16/)

    if (httpErrors.length) console.log('httpErrors:', httpErrors)
    const nonFaviconErrors = errors.filter((e) => !/404/.test(e) || httpErrors.some((u) => !u.includes('favicon')))
    assert.equal(nonFaviconErrors.length, 0, `Page/console errors: ${nonFaviconErrors.join('; ')}`)
    console.log('agent-flame-graph playwright verification: PASS')
    console.log('mobile label report:', JSON.stringify(labelReport))
  } finally {
    if (browser) await browser.close()
    server.kill('SIGTERM')
  }
})().catch((err) => {
  console.error(err)
  process.exit(1)
})
