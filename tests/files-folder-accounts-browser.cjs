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
    function bgStack(node) {
      const stack = []
      for (let p = node; p; p = p.parentElement) {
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
    const cs = getComputedStyle(el)
    const bg = bgStack(el)
    const fg = over(parseColor(cs.color), bg)
    const l1 = relLum(fg)
    const l2 = relLum(bg)
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
  }, sel)
}

async function setPreview(page, route, dark) {
  await page.goto(route, { waitUntil: 'networkidle' })
  if (!dark) return
  if (route.includes('/felix/')) {
    await page.evaluate(() => document.documentElement.classList.add('felix-dark'))
  }
  const toggle = page.locator('.mg-guide-toggle', { hasText: /Dark preview/i })
  if (await toggle.count()) {
    await toggle.click()
    await page.waitForTimeout(250)
  }
}

async function exerciseFiles(page, route, width, label) {
  await page.waitForSelector('.ui-fb', { timeout: 30000 })
  const state = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
    folders: document.querySelectorAll('.ui-fb__card').length,
    searchFont: parseFloat(getComputedStyle(document.querySelector('.ui-fb__find input')).fontSize),
    createH: document.querySelector('.ui-fb__primary')?.getBoundingClientRect().height || 0,
  }))
  assert.equal(state.overflowX, false, `${label} no horizontal overflow`)
  assert.ok(state.folders >= 4, `${label} folder cards`)
  if (width <= 375) {
    assert.ok(state.createH >= 44, `${label} create touch target`)
    assert.ok(state.searchFont >= 16, `${label} search font`)
  }
  const titleRatio = await contrastRatio(page, '.ui-fb__card strong')
  assert.ok(titleRatio && titleRatio >= 4.5, `${label} card title contrast ${titleRatio}`)

  await page.getByRole('tab', { name: 'Shared', exact: true }).click()
  await page.getByRole('button', { name: 'List' }).click()
  await page.getByRole('button', { name: /Sorted A to Z/ }).first().click()
  await page.getByRole('button', { name: 'Create folder' }).click()
  await page.getByRole('tab', { name: 'All', exact: true }).first().click()
  assert.ok(await page.getByText('Untitled folder').count(), `${label} created folder`)

  await page.locator('.ui-fb__card', { hasText: 'Spring Launch' }).first().click()
  await page.waitForSelector('.ui-fb__folder-head')
  await page.getByRole('button', { name: 'Share' }).click()
  assert.match(await page.locator('.ui-fb__status').innerText(), /Link copied/)
  await page.locator('.ui-fb__card--file').first().click()
  await page.waitForSelector('.ui-fb__work')
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Loading' }).click()
  await page.waitForSelector('[aria-busy="true"]')
  await page.getByRole('button', { name: 'Empty' }).click()
  await page.waitForSelector('.ui-fb__empty')
  await page.getByRole('button', { name: 'Sample' }).click()
}

async function exerciseFolder(page, route, width, label) {
  await page.waitForSelector('.ui-fb[data-view="folder"]', { timeout: 30000 })
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  assert.equal(overflowX, false, `${label} no horizontal overflow`)
  await page.getByRole('button', { name: 'Upload files' }).click()
  assert.ok(await page.getByText('Uploaded-Notes').count(), `${label} uploaded file`)
  await page.getByRole('button', { name: 'Files' }).first().click()
  await page.waitForSelector('.ui-fb[data-view="files"]')
}

async function exerciseAccounts(page, route, width, label) {
  await page.waitForSelector('.ui-adb', { timeout: 30000 })
  const state = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
    rows: document.querySelectorAll('.ui-adb tbody tr').length,
    filterH: document.querySelector('.ui-adb__filter')?.getBoundingClientRect().height || 0,
    emptyWork: document.body.innerText.includes('No account open'),
  }))
  assert.equal(state.overflowX, false, `${label} no horizontal overflow`)
  assert.ok(state.rows >= 1, `${label} account rows`)
  assert.equal(state.emptyWork, true, `${label} empty work area`)
  if (width <= 375) assert.ok(state.filterH >= 44, `${label} filter touch target`)

  const nameRatio = await contrastRatio(page, '.ui-adb__name')
  assert.ok(nameRatio && nameRatio >= 4.5, `${label} name contrast ${nameRatio}`)

  await page.getByRole('button', { name: /^Filter/ }).click()
  await page.getByLabel('Hiring surge').check()
  await page.keyboard.press('Escape')
  await page.locator('.ui-adb tbody').focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await page.waitForSelector('.ui-adb__detail')
  await page.locator('.ui-adb__company').click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Next page' }).click({ trial: true }).catch(() => {})
}

async function shot(page, name) {
  const shotDir = process.env.SCREENSHOT_DIR
  if (!shotDir) return
  fs.mkdirSync(shotDir, { recursive: true })
  const preview = page.locator('.ui-fb-shell, .ui-adb-shell').first()
  await preview.screenshot({ path: path.join(shotDir, `${name}.png`) })
}

async function main() {
  const port = process.env.FFA_TEST_PORT || '4187'
  const baseUrl = process.env.BASE_URL || `http://127.0.0.1:${port}`
  let server
  if (!process.env.BASE_URL) {
    server = spawn(
      path.join(root, 'node_modules/.bin/vitepress'),
      ['preview', '--port', port, '--host', '127.0.0.1'],
      { cwd: root, stdio: 'ignore' },
    )
    const ready = await waitForUrl(`${baseUrl}/margin/examples/files`)
    assert.ok(ready, 'vitepress preview failed')
  }

  const browser = await chromium.launch({ executablePath: pickChrome() })
  const routes = [
    { path: '/margin/examples/files', kind: 'files' },
    { path: '/felix/files', kind: 'files' },
    { path: '/margin/examples/folder', kind: 'folder' },
    { path: '/felix/folder', kind: 'folder' },
    { path: '/margin/examples/accounts-database', kind: 'accounts' },
    { path: '/felix/accounts-database', kind: 'accounts' },
  ]
  try {
    for (const route of routes) {
      for (const width of [1280, 375]) {
        for (const dark of [false, true]) {
          const ctx = await browser.newContext({ viewport: { width, height: 900 } })
          const page = await ctx.newPage()
          const url = `${baseUrl}${route.path}`
          await setPreview(page, url, dark)
          const mode = dark ? 'dark' : 'light'
          const surface = route.path.includes('/felix/') ? 'felix' : 'margin'
          const label = `${route.path} ${width}px ${mode}`
          if (route.kind === 'files') await page.waitForSelector('.ui-fb')
          if (route.kind === 'folder') await page.waitForSelector('.ui-fb[data-view="folder"]')
          if (route.kind === 'accounts') await page.waitForSelector('.ui-adb')
          await shot(page, `${route.kind}-${surface}-${width}-${mode}`)
          if (route.kind === 'files') await exerciseFiles(page, url, width, label)
          if (route.kind === 'folder') await exerciseFolder(page, url, width, label)
          if (route.kind === 'accounts') await exerciseAccounts(page, url, width, label)
          await ctx.close()
        }
      }
    }

    const rmCtx = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: 'reduce',
    })
    const rmPage = await rmCtx.newPage()
    await rmPage.goto(`${baseUrl}/margin/examples/files`, { waitUntil: 'networkidle' })
    await rmPage.waitForSelector('.ui-fb__card')
    const anim = await rmPage.evaluate(() => getComputedStyle(document.querySelector('.ui-fb__card')).transitionDuration)
    assert.ok(anim === '0s' || anim === '0s, 0s, 0s', `reduced motion ${anim}`)
    await rmCtx.close()

    console.log('files-folder-accounts-browser: PASS')
  } finally {
    await browser.close()
    if (server) server.kill('SIGTERM')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
