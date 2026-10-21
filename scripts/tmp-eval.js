const { spawn } = require('node:child_process')
const os = require('node:os'), path = require('node:path'), fs = require('node:fs')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const url = process.argv[2]; const expr = process.argv[3]
const width = Number(process.argv[4] || 390)
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-'))
const port = 9222 + Math.floor(Math.random() * 500)
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${userDataDir}`, `--window-size=${width},1000`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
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
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 })
  await send('Page.navigate', { url }); await sleep(2500)
  const { result } = await send('Runtime.evaluate', { expression: expr, returnByValue: true })
  console.log(JSON.stringify(result.value, null, 2))
  ws.close(); chrome.kill(); fs.rmSync(userDataDir, { recursive: true, force: true })
}
main().catch((e) => { console.error(e); chrome.kill(); process.exit(1) })
