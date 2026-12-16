#!/usr/bin/env node
const urls = [
  'https://templates.axeldiaz.com/margin/agent-router',
  'https://templates.axeldiaz.com/margin/examples/',
]
let fail = 0
for (const url of urls) {
  const res = await fetch(url)
  const text = await res.text()
  const ok =
    res.ok &&
    (url.includes('agent-router')
      ? text.includes('mg-margin-agent-router') &&
        text.includes('mg-ar__alert-title') &&
        text.includes('mg-ar__btn--primary')
      : text.includes('mg-margin-examples-index'))
  console.log(url, res.status, ok ? 'ok' : 'BAD')
  if (!ok) fail = 1
}
const home = await (await fetch('https://templates.axeldiaz.com/margin/analytics')).text()
const navOk = home.includes('Components &amp; Examples') || home.includes('Components & Examples')
console.log('sidebar Components & Examples', navOk ? 'ok' : 'BAD')
if (!navOk) fail = 1
process.exit(fail)