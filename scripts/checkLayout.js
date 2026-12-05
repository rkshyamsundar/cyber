#!/usr/bin/env node
/**
 * Check a page for layout problems in a given theme and viewport:
 * horizontal overflow, elements wider than the viewport, and console errors.
 *
 *   node scripts/checkLayout.js <url> [theme] [width] [height]
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const url = process.argv[2]
const theme = process.argv[3] || 'light'
const width = Number(process.argv[4] || 390)
const height = Number(process.argv[5] || 844)

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-'))
const port = 9222 + Math.floor(Math.random() * 500)

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    `--window-size=${width},${height}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: 'ignore' },
)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main() {
  let target = null
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(250)
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      target = list.find((t) => t.type === 'page')
    } catch {
      /* not up yet */
    }
  }
  if (!target) throw new Error('Could not reach Chrome DevTools')

  const ws = new WebSocket(target.webSocketDebuggerUrl)
  let id = 0
  const pending = new Map()
  const consoleErrors = []

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const msgId = ++id
      pending.set(msgId, { resolve, reject })
      ws.send(JSON.stringify({ id: msgId, method, params }))
    })

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '))
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text)
    }
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(JSON.stringify(msg.error)))
      else resolve(msg.result)
    }
  })

  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true })
    ws.addEventListener('error', reject, { once: true })
  })

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 768,
  })
  await send('Page.navigate', { url })
  await sleep(1200)

  // Set the theme, then re-measure.
  await send('Runtime.evaluate', {
    expression: `document.documentElement.setAttribute('data-theme', '${theme}')`,
  })
  await sleep(2500)

  const { result } = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const de = document.documentElement;
      const vw = de.clientWidth;
      const wide = [...document.querySelectorAll('body *')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > vw + 1 || r.right > vw + 1;
      }).slice(0, 8).map((el) => ({
        tag: el.tagName,
        cls: (el.className || '').toString().slice(0, 60),
        w: Math.round(el.getBoundingClientRect().width),
        right: Math.round(el.getBoundingClientRect().right),
      }));
      return {
        scrollWidth: de.scrollWidth,
        clientWidth: vw,
        docHeight: de.scrollHeight,
        theme: de.getAttribute('data-theme'),
        overflowing: wide,
      };
    })()`,
  })

  const d = result.value
  const overflow = d.scrollWidth > d.clientWidth + 1
  console.log(`URL      : ${url}`)
  console.log(`Theme    : ${d.theme}`)
  console.log(`Viewport : ${width}x${height}`)
  console.log(`Height   : ${d.docHeight}px`)
  console.log(`Overflow : ${overflow ? 'YES — horizontal scroll!' : 'none'}`)
  console.log(`  scrollWidth=${d.scrollWidth} clientWidth=${d.clientWidth}`)
  if (d.overflowing.length) {
    console.log('  Offending elements:')
    d.overflowing.forEach((e) =>
      console.log(`    <${e.tag} class="${e.cls}"> w=${e.w} right=${e.right}`),
    )
  }
  console.log(`Console errors: ${consoleErrors.length}`)
  consoleErrors.slice(0, 5).forEach((e) => console.log(`    ${e}`))

  ws.close()
  chrome.kill()
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true })
  } catch {
    /* temp dir cleanup is best-effort */
  }
}

main().catch((err) => {
  console.error(err)
  chrome.kill()
  process.exit(1)
})
