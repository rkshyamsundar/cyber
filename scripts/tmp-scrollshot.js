const { spawn } = require('node:child_process')
const os = require('node:os'), path = require('node:path'), fs = require('node:fs')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const url = process.argv[2]
const out = process.argv[3]
const theme = process.argv[4] || 'light'
const width = Number(process.argv[5] || 1440)
const height = Number(process.argv[6] || 1000)

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-'))
const port = 9222 + Math.floor(Math.random() * 500)
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${userDataDir}`, `--window-size=${width},${height}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main() {
  let target = null
  for (let i = 0; i < 40 && !target; i++) { await sleep(250); try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); target = list.find((t) => t.type === 'page') } catch {} }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  let id = 0; const pending = new Map()
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })) })
  ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result) } })
  await new Promise((res) => ws.addEventListener('open', res, { once: true }))
  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 })
  await send('Page.navigate', { url }); await sleep(1500)
  await send('Runtime.evaluate', { expression: `document.documentElement.setAttribute('data-theme','${theme}')` })
  await sleep(3200)

  // Grow the viewport to the full page so every scroll trigger fires at once.
  const { result: dims } = await send('Runtime.evaluate', { returnByValue: true, expression: '({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})' })
  const fullH = Math.min(dims.value.h + 40, 12000)
  await send('Emulation.setDeviceMetricsOverride', { width, height: fullH, deviceScaleFactor: 1, mobile: width < 768 })
  await sleep(1500)
  await send('Runtime.evaluate', { expression: 'window.dispatchEvent(new Event("resize"));window.scrollTo(0,0)' })
  await sleep(1500)

  const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: dims.value.w, height: dims.value.h, scale: 1 }, captureBeyondViewport: true })
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'))
  console.log(`Wrote ${out} (${theme} ${width}x${fullH}, ${dims.value.h}px)`)
  ws.close(); chrome.kill()
}
main().catch((e) => { console.error(e); chrome.kill(); process.exit(1) })
