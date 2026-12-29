// Browser checks for Margin and Felix analytics examples at 1280px and 375px.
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

async function contrastRatio(page, sel) {
  return page.evaluate((s) => {
    const el = document.querySelector(s)
    if (!el) return null
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    function parseColor(str) {
      ctx.clearRect(0, 0, 1, 1)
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
    function relLum([r, g, b]) {
      const lin = [r, g, b].map((v) => {
        v /= 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
    }
    const cs = getComputedStyle(el)
    let bgEl = el
    let bg = [255, 255, 255, 1]
    while (bgEl) {
      const parsed = parseColor(getComputedStyle(bgEl).backgroundColor)
      if (parsed[3] > 0.9) {
        bg = parsed
        break
      }
      bgEl = bgEl.parentElement
    }
    const fg = over(parseColor(cs.color), bg)
    const l1 = relLum(fg)
    const l2 = relLum(bg)
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
  }, sel)
}

async function setPreviewDark(page, route) {
  if (route.includes('/felix/')) {
    await page.evaluate(() => document.documentElement.classList.add('felix', 'felix-dark'))
    const toggle = page.locator('button', { hasText: /Dark preview/i })
    if (await toggle.count()) await toggle.first().click()
  } else {
    const toggle = page.locator('.mg-guide-toggle', { hasText: /Dark preview/i })
    if (await toggle.count()) await toggle.click()
  }
  await page.waitForTimeout(250)
}

async function exerciseRevenue(page, label, width) {
  await page.waitForSelector('.ui-ra', { timeout: 30000 })
  const gross = await page.locator('.ui-ra__stat strong').first().innerText()
  assert.match(gross, /96,412/, `${label} 7d gross`)
  await page.getByRole('button', { name: 'Last 7 days' }).click()
  await page.getByRole('option', { name: 'Last 30 days' }).click()
  await page.waitForTimeout(150)
  assert.match(await page.locator('.ui-ra__stat strong').first().innerText(), /414,572/, `${label} 30d gross`)
  await page.getByRole('button', { name: 'Export' }).click()
  assert.match(await page.locator('.ui-ra__status').innerText(), /Export started/, `${label} export`)
  await page.getByRole('button', { name: 'Save as report' }).click()
  assert.match(await page.locator('.ui-ra__status').innerText(), /Saved to Reports/, `${label} save`)
  await page.locator('.ui-ra__chart').first().focus()
  await page.keyboard.press('ArrowRight')
  assert.ok(await page.locator('.ui-ra__tip').count(), `${label} chart keyboard readout`)
  await page.getByRole('button', { name: 'Empty' }).click()
  await page.getByRole('button', { name: 'Connect store' }).click()
  assert.match(await page.locator('.ui-ra__status').innerText(), /Store connected/, `${label} connect`)
  await page.getByRole('button', { name: 'Sample' }).click()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  assert.equal(overflow, false, `${label} no horizontal overflow`)
  const mainW = await page.locator('.ui-ra__main').evaluate((el) => el.getBoundingClientRect().width)
  assert.ok(mainW >= 200, `${label} main column width ${mainW}`)
  if (width <= 375) {
    const metrics = await page.evaluate(() => {
      const btn = document.querySelector('.ui-ra__btn')
      const input = document.querySelector('.ui-ra__search input')
      return {
        h: btn ? btn.getBoundingClientRect().height : 0,
        font: input ? parseFloat(getComputedStyle(input).fontSize) : 16,
      }
    })
    assert.ok(metrics.h >= 44, `${label} touch target ${metrics.h}`)
    assert.ok(metrics.font >= 16, `${label} input font ${metrics.font}`)
  }
  const ratio = await contrastRatio(page, '.ui-ra__stat strong')
  assert.ok(ratio && ratio >= 4.5, `${label} figure contrast ${ratio}`)
}

async function exerciseAgent(page, label, width) {
  await page.waitForSelector('.ui-aa', { timeout: 30000 })
  assert.match(await page.locator('.ui-aa__stats strong').first().innerText(), /12\.4k/, `${label} 7d runs`)
  await page.getByRole('radio', { name: 'Last 30d' }).click()
  assert.match(await page.locator('.ui-aa__stats strong').first().innerText(), /53\.1k/, `${label} 30d runs`)
  await page.getByRole('button', { name: 'Export' }).click()
  assert.match(await page.locator('.ui-aa__status').innerText(), /model-usage\.csv downloaded/, `${label} export`)
  const before = await page.locator('.ui-aa__card header strong').innerText()
  await page.locator('.ui-aa__legend button').first().click()
  const after = await page.locator('.ui-aa__card header strong').innerText()
  assert.notEqual(before, after, `${label} legend updates token total`)
  await page.locator('.ui-aa__legend button').first().click()
  await page.locator('.ui-aa tbody tr[data-row="0"]').click()
  assert.match(await page.locator('.ui-aa__status').innerText(), /only/, `${label} row isolate`)
  await page.locator('.ui-aa__tabs button[aria-selected="true"]').focus()
  await page.keyboard.press('ArrowRight')
  assert.match(await page.locator('.ui-aa__status').innerText(), /opens here/, `${label} tab keyboard`)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  assert.equal(overflow, false, `${label} no horizontal overflow`)
  const mainW = await page.locator('.ui-aa__main').evaluate((el) => el.getBoundingClientRect().width)
  assert.ok(mainW >= 200, `${label} main column width ${mainW}`)
  if (width <= 375) {
    const h = await page.locator('.ui-aa__btn').first().evaluate((el) => el.getBoundingClientRect().height)
    assert.ok(h >= 44, `${label} touch target ${h}`)
  }
  const ratio = await contrastRatio(page, '.ui-aa__stats strong')
  assert.ok(ratio && ratio >= 4.5, `${label} figure contrast ${ratio}`)
  const rowRatio = await contrastRatio(page, '.ui-aa tbody tr td')
  assert.ok(rowRatio && rowRatio >= 4.5, `${label} table contrast ${rowRatio}`)
}

async function main() {
  const port = process.env.ANALYTICS_TEST_PORT || '4187'
  const baseUrl = process.env.BASE_URL || `http://127.0.0.1:${port}`
  let server
  if (!process.env.BASE_URL) {
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    const ready = await waitForUrl(`${baseUrl}/margin/examples/analytics`)
    assert.ok(ready, 'vitepress preview failed')
  }

  const browser = await chromium.launch({ executablePath: pickChrome() })
  const shotDir = process.env.SCREENSHOT_DIR
  try {
    const pages = [
      [`${baseUrl}/margin/examples/analytics`, 'revenue', 'margin-analytics'],
      [`${baseUrl}/felix/revenue-analytics`, 'revenue', 'felix-revenue-analytics'],
      [`${baseUrl}/margin/examples/agent-analytics`, 'agent', 'margin-agent-analytics'],
      [`${baseUrl}/felix/agent-analytics`, 'agent', 'felix-agent-analytics'],
    ]
    for (const [route, kind, slug] of pages) {
      for (const width of [1280, 375]) {
        for (const dark of [false, true]) {
          const ctx = await browser.newContext({ viewport: { width, height: 900 } })
          const page = await ctx.newPage()
          await page.goto(route, { waitUntil: 'networkidle' })
          if (dark) await setPreviewDark(page, route)
          const mode = dark ? 'dark' : 'light'
          const label = `${slug} ${width}px ${mode}`
          if (shotDir) {
            fs.mkdirSync(shotDir, { recursive: true })
            const target = page.locator(kind === 'revenue' ? '.ui-ra-shell' : '.ui-aa-shell')
            await target.screenshot({ path: path.join(shotDir, `${slug}-${width}-${mode}.png`) })
          }
          if (kind === 'revenue') await exerciseRevenue(page, label, width)
          else await exerciseAgent(page, label, width)
          await ctx.close()
        }
      }
    }

    const rmCtx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
    const rmPage = await rmCtx.newPage()
    await rmPage.goto(`${baseUrl}/margin/examples/analytics`, { waitUntil: 'networkidle' })
    await rmPage.waitForSelector('.ui-ra__bar')
    const transition = await rmPage.evaluate(() => getComputedStyle(document.querySelector('.ui-ra__bar')).transitionDuration)
    assert.ok(transition === '0s' || transition === '0s, 0s', `reduced motion bar transition ${transition}`)
    await rmCtx.close()
    console.log('analytics-screens-browser: PASS')
  } finally {
    await browser.close()
    if (server) server.kill('SIGTERM')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
