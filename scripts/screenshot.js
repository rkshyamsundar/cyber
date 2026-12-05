#!/usr/bin/env node
/**
 * Screenshot a page in a given theme at a given viewport.
 *
 *   node scripts/screenshot.js <url> <out.png> [theme] [width] [height] [fullPage]
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const url = process.argv[2]
const out = process.argv[3]
const theme = process.argv[4] || 'light'
const width = Number(process.argv[5] || 1440)
const height = Number(process.argv[6] || 900)
const fullPage = (process.argv[7] || '') === 'full'

if (!url || !out) {
  console.error('Usage: node scripts/screenshot.js <url> <out.png> [theme] [w] [h] [full]')
  process.exit(1)
}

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

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const msgId = ++id
      pending.set(msgId, { resolve, reject })
      ws.send(JSON.stringify({ id: msgId, method, params }))
    })

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data)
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
  await send('Runtime.evaluate', {
    expression: `document.documentElement.setAttribute('data-theme','${theme}')`,
  })
  await sleep(3000)

  let clip
  if (fullPage) {
    const { result } = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight })`,
    })
    clip = { x: 0, y: 0, width: result.value.w, height: result.value.h, scale: 1 }
  }

  const shot = await send('Page.captureScreenshot', {
    format: 'png',
    ...(clip ? { clip, captureBeyondViewport: true } : {}),
  })
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'))
  console.log(`Wrote ${out} (${theme} ${width}x${height}${fullPage ? ' full-page' : ''})`)

  ws.close()
  chrome.kill()
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true })
  } catch {
    /* best-effort */
  }
}

main().catch((err) => {
  console.error(err)
  chrome.kill()
  process.exit(1)
})
