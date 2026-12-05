#!/usr/bin/env node
/**
 * Measure the rendered height of a page using headless Chrome + CDP.
 * Zero dependencies: Node 22+ ships a global WebSocket.
 *
 *   node scripts/measurePage.js <url> [viewportWidth]
 *
 * Prints the document scroll height and the height of each [data-section]
 * block, so page length can be compared before and after a change.
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const url = process.argv[2]
const width = Number(process.argv[3] || 1440)

if (!url) {
  console.error('Usage: node scripts/measurePage.js <url> [width]')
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
    `--window-size=${width},1000`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: 'ignore' },
)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getJson(pathname) {
  const res = await fetch(`http://127.0.0.1:${port}${pathname}`)
  return res.json()
}

async function main() {
  let target = null
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(250)
    try {
      const list = await getJson('/json/list')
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
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await send('Page.navigate', { url })
  await sleep(3500)

  const { result } = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const sections = [...document.querySelectorAll('[data-section]')].map((el) => ({
        id: el.id,
        label: el.dataset.label || '',
        height: Math.round(el.getBoundingClientRect().height),
      }));
      return {
        docHeight: document.documentElement.scrollHeight,
        bodyHeight: document.body.scrollHeight,
        sections,
      };
    })()`,
  })

  const d = result.value
  console.log(`URL      : ${url}`)
  console.log(`Viewport : ${width}px`)
  console.log(`Height   : ${d.docHeight}px`)
  console.log(`Sections : ${d.sections.length}`)
  for (const s of d.sections) {
    console.log(`   ${String(s.height).padStart(6)}px  ${s.id}  (${s.label})`)
  }
  const sum = d.sections.reduce((a, s) => a + s.height, 0)
  console.log(`Sum of sections: ${sum}px`)

  ws.close()
  chrome.kill()
  fs.rmSync(userDataDir, { recursive: true, force: true })
}

main().catch((err) => {
  console.error(err)
  chrome.kill()
  process.exit(1)
})
