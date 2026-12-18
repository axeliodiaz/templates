const { chromium } = require('playwright')
const { spawn } = require('node:child_process')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const out = path.join(root, '.artifacts/agent-flame-graph')
fs.mkdirSync(out, { recursive: true })

const artifactDir = '/opt/cursor/artifacts'
fs.mkdirSync(artifactDir, { recursive: true })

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

  const errors = []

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

    async function verifyDesktop(colorScheme, label) {
      const ctx = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        deviceScaleFactor: 1,
        colorScheme,
        reducedMotion: 'reduce',
      })
      const page = await ctx.newPage()
      page.on('pageerror', (e) => errors.push(`${label}: ${e.message}`))
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`${label}: ${msg.text()}`)
      })

      await page.goto(`http://127.0.0.1:${port}/margin/agent-flame-graph`, {
        waitUntil: 'networkidle',
      })
      await page.evaluate(() => document.fonts.ready)

      if (colorScheme === 'light') {
        const sidebarLink = page.locator('.VPSidebar a[href="/margin/agent-flame-graph"]')
        assert.equal(await sidebarLink.count(), 1)
        assert.equal((await sidebarLink.textContent()).trim(), 'Agent Flame Graph')
        assert.equal(await page.locator('#mg-margin-agent-flame-graph').count(), 1)
      }

      if (label === 'dark-preview') {
        await page.getByRole('button', { name: /Dark preview/i }).click()
        await page.waitForTimeout(120)
      }

      const card = page.locator('.mg-fg').first()
      await card.waitFor({ state: 'visible' })
      await card.scrollIntoViewIfNeeded()

      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
        `No horizontal page overflow (${label})`,
      )

      const header = await card.innerText()
      assert.match(header, /Ship v2\.4/)
      assert.match(header, /Live/)
      assert.match(header, /2m 04s/)
      assert.match(header, /169\.4K tokens/)
      assert.match(header, /\$3\.10/)
      assert.match(header, /Click a block to zoom in/)

      const blocks = card.locator('.mg-fg__desktop .mg-fg__block')
      assert.ok((await blocks.count()) >= 30, 'dense flame graph blocks')

      const ruler = await card.locator('.mg-fg__ruler').innerText()
      assert.match(ruler, /30s/)
      assert.match(ruler, /1m/)

      assert.equal(await card.locator('.mg-fg__block--error').count(), 1, 'red error span')

      const tooltip = card.locator('.mg-fg__tooltip')
      await tooltip.waitFor({ state: 'visible' })
      assert.match(await tooltip.innerText(), /Agent · Running/)
      assert.match(await tooltip.innerText(), /9\.2s|124s|2m/)

      await card.getByRole('button', { name: 'Tokens', exact: true }).click()
      assert.match(await card.locator('.mg-fg__ruler').innerText(), /K/)

      await card.getByRole('button', { name: 'Time', exact: true }).click()

      await card.locator('.mg-fg__desktop .mg-fg__block', { hasText: 'Test Runner' }).click()
      assert.match(await card.locator('.mg-fg__crumbs').innerText(), /Test Runner/)
      const zoomedBlocks = await card.locator('.mg-fg__desktop .mg-fg__block').count()
      assert.ok(zoomedBlocks < 30, 'zoom hides sibling spans')

      await card.getByRole('button', { name: 'Run', exact: true }).click()
      assert.match(await card.locator('.mg-fg__zoom-hint').innerText(), /zoom in/)

      const searchInput = card.getByLabel('Search spans')
      await searchInput.fill('shell')
      assert.ok((await card.locator('.mg-fg__desktop .mg-fg__block.is-match').count()) >= 3)
      await card.getByLabel('Clear search').click()

      await page.getByRole('tab', { name: 'Code', exact: true }).click()
      assert.match(await page.locator('.mg-example-tabs').innerText(), /<MarginAgentFlameGraph \/>/)
      await page.getByRole('tab', { name: 'Preview', exact: true }).click()

      await card.screenshot({ path: path.join(out, `desktop-1280-${label}.png`) })
      await card.screenshot({
        path: path.join(artifactDir, `agent-flame-graph-desktop-1280-${label}.png`),
      })

      await ctx.close()
    }

    await verifyDesktop('light', 'light')
    await verifyDesktop('light', 'dark-preview')

    const mobileCtx = await browser.newContext({
      viewport: { width: 375, height: 812 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    })
    const mPage = await mobileCtx.newPage()
    mPage.on('pageerror', (e) => errors.push(`mobile: ${e.message}`))
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`mobile: ${msg.text()}`)
    })

    await mPage.goto(`http://127.0.0.1:${port}/margin/agent-flame-graph`, {
      waitUntil: 'networkidle',
    })
    await mPage.evaluate(() => document.fonts.ready)

    const mCard = mPage.locator('.mg-fg').first()
    await mCard.waitFor({ state: 'visible' })

    assert.ok(
      await mPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      'No horizontal overflow at 375px',
    )

    assert.equal(await mCard.locator('.mg-fg__desktop').isVisible(), false)
    assert.equal(await mCard.locator('.mg-fg__mobile').isVisible(), true)

    const mRows = mCard.locator('.mg-fg__list-row')
    assert.ok((await mRows.count()) >= 30, 'mobile list depth')

    await mPage.addStyleTag({
      content: '.VPNav,.VPLocalNav,.tpl-theme-toggle{visibility:hidden!important}',
    })
    await mCard.scrollIntoViewIfNeeded()
    await mCard.screenshot({ path: path.join(out, 'mobile-375.png') })
    await mCard.screenshot({ path: path.join(artifactDir, 'agent-flame-graph-mobile-375.png') })

    await mobileCtx.close()

    const nonNoise = errors.filter((e) => !/favicon|404 \(Not Found\)/i.test(e))
    assert.equal(nonNoise.length, 0, `Page/console errors: ${nonNoise.join('; ')}`)
    console.log('agent-flame-graph playwright verification: PASS')
  } finally {
    if (browser) await browser.close()
    server.kill('SIGTERM')
  }
})().catch((err) => {
  console.error(err)
  process.exit(1)
})